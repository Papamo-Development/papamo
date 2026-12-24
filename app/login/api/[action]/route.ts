import { desktopReturn } from "../../desktop-return";
import { autofillKey, autofillServer, pautofillGrant } from "../../pautofill-grant";
import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import {
  identity,
  archive,
  remote,
  seal,
  unseal,
  sessionCookie,
  attemptCookie,
  productCookie,
  cookieOptions,
} from "../../service";
function reply(data: object, status = 200) {
  return NextResponse.json(data, {
    status,
    headers: { "Cache-Control": "private, no-store" },
  });
}
// Enough to recognise the inbox without printing the address on a screen anyone may see.
function maskedEmail(email: string) {
  const at = email.lastIndexOf("@");
  return email.slice(0, Math.min(2, at)) + "•••" + email.slice(at);
}
export async function POST(
  req: NextRequest,
  ctx: RouteContext<"/login/api/[action]">,
) {
  if (
    req.headers.get("origin") !== req.nextUrl.origin ||
    !req.headers.get("content-type")?.startsWith("application/json")
  )
    return reply({ error: "Request origin rejected." }, 403);
  const { action } = await ctx.params;
  const session = unseal("session", req.cookies.get(sessionCookie)?.value),
    attempt = unseal("attempt", req.cookies.get(attemptCookie)?.value);
  try {
    const data = await req.json();
    if (action === "logout") {
      if (session) {
        const r = await remote(identity + "/auth/logout", session, {});
        if (!r.ok && r.status !== 401)
          return reply({ error: "Could not sign out. Try again." }, 503);
      }
      const product = unseal(
        "product",
        req.cookies.get(productCookie)?.value,
      )?.split(":")[1];
      if (product)
        await remote(
          archive + "/auth/session",
          product,
          undefined,
          "DELETE",
        ).catch(() => null);
      const out = reply({ ok: true });
      for (const name of [sessionCookie, productCookie, attemptCookie])
        out.cookies.delete(name);
      return out;
    }
    if (
      [
        "archive",
        "plus-billing",
        "game",
        "desktop",
        "inbox",
        "phone-pair",
        "pair-opened",
        "phones",
        "phone-remove",
        "archive-erase",
        "mark-read",
        "contact-cards",
        "contact-save",
        "chats",
        "attachment",
        "health",
        "message-update",
        "outbox",
        "outbox-send",
        "outbox-cancel",
        "admin-plans",
        "admin-plan-save",
        "admin-accounts",
        "admin-account-plan",
        "team",
        "team-add",
        "team-remove",
        "api-key-create",
        "webhooks",
        "webhook-add",
        "webhook-remove",
        "webhook-replay",
        "pautofill-account",
        "pautofill-desktop",
        "vault-reset",
        "password-check",
        "autofill-create",
        "autofill-revoke",
      ].includes(action)
    ) {
      if (!session) return reply({ error: "Sign in again." }, 401);
      const check = await remote(identity + "/auth/session", session);
      if (!check.ok)
        return reply(
          { error: "Your session could not be verified." },
          check.status,
        );
      if (action === "game") {
        const r = await remote(identity + "/auth/web-handoff", session, {});
        if (!r.ok)
          return reply({ error: "Could not open 1.6 Competitive." }, 503);
        const url = new URL("/pwa/", identity);
        url.searchParams.set("handoff", (await r.json()).token);
        return reply({ url: url.href });
      }
      const { player } = await check.json();
      if (data.subject !== undefined && data.subject !== player.id)
        return reply({ error: "Account changed. Open your inbox again." }, 409);
      if (action === "password-check") {
        // Unlocks the web vault: only says whether this is the signed-in account's password. The
        // session made by checking it ends at once. 401 would mean this session itself ended.
        if (typeof data.password !== "string" || !data.password)
          return reply({ error: "Enter your password." }, 400);
        const made = await remote(identity + "/auth/login", undefined, { username: player.username, password: data.password });
        if (made.status === 429) return reply({ error: "Too many tries. Wait a minute and try again." }, 429);
        if (made.status >= 500) return reply({ error: "Could not check your password. Try again." }, 503);
        const found = made.ok ? await made.json() : null;
        if (typeof found?.token === "string")
          await remote(identity + "/auth/logout", found.token, {}).catch(() => null);
        if (!found || String(found.player?.id) !== String(player.id))
          return reply({ error: "Wrong password." }, 403);
        return reply({ ok: true });
      }
      const key = process.env.PAPAMO_PSMS_EXCHANGE_KEY?.trim();
      if (!key) return reply({ error: "The archive is unavailable." }, 503);
      if (action === "vault-reset") {
        // The lost-key reset is confirmed from the account's own email. Only the address, masked,
        // comes back here; the link never does.
        const email = typeof player.email === "string" ? player.email : "";
        if (!email) return reply({ error: "Your account has no email address. Write to info@papamo.dev to reset it." }, 409);
        const grant = await remote(archive + "/auth/exchange", key, { subject: player.id, username: player.username });
        if (!grant.ok) return reply({ error: "Could not reach your vault. Try again." }, 503);
        await remote(archive + "/auth/session", (await grant.json()).token, undefined, "DELETE").catch(() => null);
        const link = await remote(archive + "/auth/reset", key, { subject: player.id });
        if (link.status === 429) return reply({ error: "We just sent a link. Check your email, or try again in a minute." }, 429);
        if (!link.ok) return reply({ error: "Could not start the reset. Try again." }, 503);
        const sent = await remote(autofillServer + "/v1/account/reset/mail", autofillKey(key), { email, token: (await link.json()).token });
        if (!sent.ok) return reply({ error: "Could not send the email. Try again in a minute." }, 503);
        return reply({ email: maskedEmail(email) });
      }
      if (action === "pautofill-account") {
        const accountKey = autofillKey(key);
        // Resolve billing for the personal archive, independently of the selected team inbox.
        let plus = false;
        const archiveGrant = await remote(archive + "/auth/exchange", key, {subject:player.id,username:player.username}).catch(()=>null);
        if (archiveGrant?.ok) {
          const {token} = await archiveGrant.json();
          try {
            const me = await remote(archive + "/me", token).catch(()=>null);
            if (me?.ok) plus = ["plus","enterprise"].includes((await me.json()).plan?.id);
          } finally {
            await remote(archive + "/auth/session", token, undefined, "DELETE").catch(()=>null);
          }
        }
        const grant = await remote(autofillServer + "/v1/account/exchange",accountKey,{subject:String(player.id),plus});
        if (!grant.ok) return reply({error:"Email setup is unavailable."},503);
        return reply({...await grant.json(),username:player.username,subject:String(player.id)});
      }
      if (action.startsWith("autofill-")) {
        const owner = await remote(archive + "/auth/exchange", key, {
          subject: player.id,
          username: player.username,
        });
        if (!owner.ok)
          return reply({ error: "Could not connect your archive." }, 503);
        const { token } = await owner.json();
        try {
          const issuing = action === "autofill-create";
          const grant = await remote(
            archive + "/auth/browser",
            token,
            undefined,
            issuing ? "POST" : "DELETE",
          );
          if (!grant.ok)
            return reply({ error: "Could not change browser access." }, 503);
          return reply(
            issuing ? { token: (await grant.json()).token, username: player.username } : { ok: true },
          );
        } finally {
          await remote(
            archive + "/auth/session",
            token,
            undefined,
            "DELETE",
          ).catch(() => null);
        }
      }
      if (action === "desktop") {
        let finish: (token: string) => string;
        try {
          finish = desktopReturn(data.port, data.state, data.key);
        } catch {
          return reply({ error: "Invalid desktop sign-in request." }, 400);
        }
        const grant = await remote(archive + "/auth/exchange", key, {
          subject: player.id,
          username: player.username,
        });
        if (!grant.ok) return reply({ error: "Could not connect your messages." }, 503);
        const { token } = await grant.json();
        if (data.sync === true) {
          // Both services receive the verified personal subject. Never trust a subject from the fragment.
          try {
            const me = await remote(archive + "/me", token);
            if (!me.ok) throw new Error();
            const plus = ["plus", "enterprise"].includes((await me.json()).plan?.id);
            const subject = String(player.id);
            const response = await remote(autofillServer + "/v1/account/exchange", autofillKey(key), {
              subject, plus,
            });
            if (!response.ok) throw new Error();
            const { token: authenticator } = await response.json();
            if (typeof authenticator !== "string") throw new Error();
            return reply({ url: finish(JSON.stringify({ version: 2, subject, token, authenticator })) });
          } catch {
            await remote(archive + "/auth/session", token, undefined, "DELETE").catch(() => null);
            return reply({ error: "Could not connect pVault sync. Try signing in again." }, 503);
          }
        }
        return reply({ url: finish(token) });
      }
      if (action === "pautofill-desktop") {
        // The pAutofill desktop app signs in through this page and gets, sealed to its loopback
        // key, a year-long session for one-time codes from pSMS and one for the pAutofill receiver.
        let finish: (payload: string) => string;
        try {
          finish = desktopReturn(data.port, data.state, data.key);
        } catch {
          return reply({ error: "Invalid desktop sign-in request." }, 400);
        }
        const made = await pautofillGrant(player, key);
        if ("error" in made) return reply({ error: made.error }, made.status);
        return reply({ url: finish(JSON.stringify(made.grant)) });
      }
      const stored = unseal(
        "product",
        req.cookies.get(productCookie)?.value,
      )?.split(":");
      let token = stored && stored[0] === player.id ? stored[1] : undefined;
      // A team member can open an inbox shared with them; the archive checks membership.
      const inbox = Number.isSafeInteger(data.inbox) && data.inbox > 0 ? String(data.inbox) : null;
      const call = (url: string, tok?: string, body?: object, method?: string) =>
        remote(url, tok, body, method, {
          ...(inbox ? { "x-psms-inbox": inbox } : {}),
          ...(url.startsWith(archive + "/") && /^[0-9a-f]{64}$/.test(req.headers.get("x-pvault-writer") ?? "")
            ? { "x-pvault-writer": req.headers.get("x-pvault-writer")! } : {}),
        });
      let me = token ? await call(archive + "/me", token) : null;
      if (!me || me.status === 401) {
        const r = await call(archive + "/auth/exchange", key, {
          subject: player.id,
          username: player.username,
        });
        if (!r.ok)
          return reply({ error: "Could not connect your archive." }, 503);
        token = (await r.json()).token;
        me = await call(archive + "/me", token);
      }
      if (!me.ok || !token)
        return reply({ error: "Could not load your archive." }, 503);
      const usage = await me.json();
      let out = reply({ used: usage.used, limit: usage.limit });
      if (action === "plus-billing") {
        const result = await remote(archive + "/billing/plus", token, {});
        if (!result.ok) return reply({ error: result.status === 409
          ? "Checkout is unavailable for this plan or account."
          : "Billing is temporarily unavailable. Please try again." }, result.status);
        const { url } = await result.json();
        const target = new URL(url);
        if (target.protocol !== "https:" || !(target.hostname === "polar.sh" || target.hostname.endsWith(".polar.sh")))
          return reply({ error: "Invalid billing destination." }, 502);
        out = reply({ url: target.href });
      } else if (action === "inbox") {
        const offset = data.offset ?? 0;
        if (!Number.isSafeInteger(offset) || offset < 0 || offset > 2147483647)
          return reply({ error: "Invalid archive page." }, 400);
        const page = await call(
          archive + "/messages?limit=100&offset=" + offset,
          token,
        );
        if (!page.ok)
          return reply({ error: "Could not load these messages." }, 503);
        const { messages, next_offset } = await page.json();
        out = reply({
          subject: player.id,
          username: player.username,
          messages,
          next_offset,
          used: usage.used,
          limit: usage.limit,
          plan: usage.plan ?? null,
          admin: usage.admin === true,
        });
      }
      if (action === "phone-pair") {
        const result = await call(archive + (data.sharedKit === true ? "/pair/shared-kit" : "/pair"), token, {});
        if (result.status === 409)
          return reply({ error: "This recovery kit is incompatible with the archive. Use its original kit to pair a phone." }, 409);
        if (!result.ok)
          return reply(
            { error: "Could not create the phone upload token." },
            503,
          );
        out = reply({ token: (await result.json()).token, username: player.username });
      }
      if (action === "message-update") {
        const { id, starred, read } = data;
        if (
          typeof id !== "string" || !/^[0-9a-f-]{36}$/i.test(id) ||
          (starred !== undefined && typeof starred !== "boolean") ||
          (read !== undefined && typeof read !== "boolean") ||
          (starred === undefined && read === undefined)
        )
          return reply({ error: "Invalid message change." }, 400);
        const result = await call(archive + "/messages/" + id, token, { starred, read }, "PATCH");
        if (!result.ok) return reply({ error: "Could not update this message." }, 503);
        out = reply({ ok: true });
      }
      if (action === "outbox") {
        const result = await call(archive + "/outbox", token);
        if (!result.ok) return reply({ error: "Could not load your outbox." }, 503);
        const outbox = await result.json();
        out = reply({ messages: outbox.messages, computer_seen_at: outbox.computer_seen_at ?? null });
      }
      if (action === "outbox-send") {
        // Sealed with the archive key in the browser; the server never sees who or what.
        const envelope = data.envelope;
        if (typeof envelope !== "string" || !envelope.length || envelope.length > 16000)
          return reply({ error: "Invalid reply." }, 400);
        // A scheduled text waits until send_at (Unix seconds); only the time is visible.
        const sendAt = Number.isSafeInteger(data.send_at) ? data.send_at : undefined;
        const result = await call(archive + "/outbox", token, { envelope, send_at: sendAt });
        if (result.status === 402) return reply({ error: "Replies are not included in your plan. See papamo.dev/vault#plans." }, 402);
        if (result.status === 429) return reply({ error: "Too many replies are waiting. Open the app on your Mac." }, 429);
        if (!result.ok) return reply({ error: "Could not queue this reply." }, 503);
        out = reply(await result.json());
      }
      if (action === "admin-plans") {
        const result = await call(archive + "/admin/plans", token);
        if (result.status === 403) return reply({ error: "Only admins can edit plans." }, 403);
        if (!result.ok) return reply({ error: "Could not load plans." }, 503);
        out = reply(await result.json());
      }
      if (action === "admin-plan-save") {
        const { id, plan } = data;
        if (typeof id !== "string" || !/^[a-z]+$/.test(id) || !plan || typeof plan !== "object")
          return reply({ error: "Invalid plan." }, 400);
        const result = await call(archive + "/admin/plans/" + id, token, plan, "PUT");
        if (result.status === 403) return reply({ error: "Only admins can edit plans." }, 403);
        if (result.status === 422) return reply({ error: "Check the plan's name, limits, price and perks." }, 422);
        if (!result.ok) return reply({ error: "Could not save this plan." }, 503);
        revalidatePath("/vault");
        out = reply(await result.json());
      }
      if (action === "admin-accounts") {
        const q = typeof data.q === "string" ? data.q.slice(0, 80) : "";
        const result = await call(archive + "/admin/accounts?q=" + encodeURIComponent(q), token);
        if (result.status === 403) return reply({ error: "Only admins can manage accounts." }, 403);
        if (!result.ok) return reply({ error: "Could not load accounts." }, 503);
        out = reply(await result.json());
      }
      if (action === "admin-account-plan") {
        const { id, plan, message_limit } = data;
        if (!Number.isSafeInteger(id) || typeof plan !== "string" || !/^[a-z]+$/.test(plan) ||
          (message_limit !== null && message_limit !== undefined && (!Number.isSafeInteger(message_limit) || message_limit < 1)))
          return reply({ error: "Invalid change." }, 400);
        const result = await call(archive + "/admin/accounts/" + id + "/plan", token, { plan, message_limit: message_limit ?? null }, "PUT");
        if (result.status === 403) return reply({ error: "Only admins can manage accounts." }, 403);
        if (!result.ok) return reply({ error: "Could not change this account's plan." }, 503);
        out = reply({ ok: true });
      }
      if (action === "team") {
        const result = await call(archive + "/team", token);
        if (!result.ok) return reply({ error: "Could not load your team." }, 503);
        out = reply(await result.json());
      }
      if (action === "team-add" || action === "team-remove") {
        if (!Number.isSafeInteger(data.id) || data.id < 1) return reply({ error: "Enter an account number." }, 400);
        const result = action === "team-add"
          ? await call(archive + "/team", token, { account_id: data.id })
          : await call(archive + "/team/" + data.id, token, undefined, "DELETE");
        if (result.status === 402) return reply({ error: "Team inboxes are part of Plus. See papamo.dev/vault#plans." }, 402);
        if (result.status === 404) return reply({ error: "No account has that number." }, 404);
        if (!result.ok) return reply({ error: "Could not change your team." }, 503);
        out = reply({ ok: true });
      }
      if (action === "api-key-create") {
        if (data.inbox != null || data.subject !== player.id)
          return reply({ error: "Open your own inbox to create an API key." }, 403);
        if (data.never_expires !== undefined && typeof data.never_expires !== "boolean")
          return reply({ error: "Choose a valid expiration." }, 400);
        const grant = await remote(archive + "/computers", token, { never_expires: data.never_expires === true });
        if (grant.status === 402)
          return reply({ error: "API keys require a plan with computer access." }, 402);
        if (!grant.ok) return reply({ error: "Could not create an API key. Try again." }, grant.status);
        const issued = await grant.json();
        if (typeof issued.token !== "string" || !/^[a-f0-9]{64}$/.test(issued.token))
          return reply({ error: "The archive returned an invalid key." }, 502);
        out = reply({ token: issued.token });
      }
      if (action === "webhooks") {
        const [list, log] = await Promise.all([call(archive + "/webhooks", token), call(archive + "/webhooks/deliveries", token)]);
        if (!list.ok || !log.ok) return reply({ error: "Could not load webhooks." }, 503);
        out = reply({ ...(await list.json()), ...(await log.json()) });
      }
      if (action === "webhook-add") {
        if (typeof data.url !== "string" || data.url.length > 500) return reply({ error: "Enter an HTTPS URL." }, 400);
        const result = await call(archive + "/webhooks", token, { url: data.url });
        if (result.status === 402) return reply({ error: "Managed webhooks are part of Plus. See papamo.dev/vault#plans." }, 402);
        if (result.status === 422) return reply({ error: "Use an HTTPS URL without a password." }, 422);
        if (result.status === 409) return reply({ error: "That destination is already added." }, 409);
        if (result.status === 429) return reply({ error: "You can add up to 10 destinations." }, 429);
        if (!result.ok) return reply({ error: "Could not add this webhook." }, 503);
        out = reply(await result.json());
      }
      if (action === "webhook-remove" || action === "webhook-replay") {
        const id = data.id;
        const ok = action === "webhook-remove" ? typeof id === "string" && /^[0-9a-f-]{36}$/.test(id) : Number.isSafeInteger(id);
        if (!ok) return reply({ error: "Invalid webhook." }, 400);
        const result = action === "webhook-remove"
          ? await call(archive + "/webhooks/" + id, token, undefined, "DELETE")
          : await call(archive + "/webhooks/deliveries/" + id + "/replay", token, {});
        if (!result.ok) return reply({ error: "Could not update this webhook." }, 503);
        out = reply({ ok: true });
      }
      if (action === "outbox-cancel") {
        if (typeof data.id !== "string" || !/^[0-9a-f-]{36}$/i.test(data.id))
          return reply({ error: "Invalid reply." }, 400);
        const result = await call(archive + "/outbox/" + data.id, token, undefined, "DELETE");
        if (!result.ok) return reply({ error: "That reply is already being sent." }, 409);
        out = reply({ ok: true });
      }
      // Conversations and files from pSMS for Mac, sealed with the archive key.
      if (action === "chats") {
        const result = await call(archive + "/chats", token);
        out = reply({ chats: result.ok ? (await result.json()).chats : [] });
      }
      // Whether the phone is still sending: last text, daily check-in and texts the Mac saw.
      if (action === "health") {
        const result = await call(archive + "/health", token);
        if (!result.ok) return reply({ error: "Could not check your phone." }, 503);
        out = reply(await result.json());
      }
      if (action === "attachment") {
        const { id, index } = data;
        if (typeof id !== "string" || !/^[0-9a-f-]{36}$/i.test(id) || !Number.isInteger(index) || index < 0 || index > 9)
          return reply({ error: "Invalid file." }, 400);
        const result = await call(archive + "/messages/" + id + "/attachments/" + index, token);
        if (!result.ok) return reply({ error: "Could not load this file." }, result.status === 404 ? 404 : 503);
        out = reply({ envelope: (await result.json()).envelope });
      }
      if (action === "contact-cards") {
        const result = await call(archive + "/contacts/cards", token);
        if (!result.ok) return reply({ error: "Could not load contacts." }, 503);
        out = reply({ cards: (await result.json()).cards });
      }
      if (action === "contact-save") {
        const id = data.contact_id, envelope = data.envelope;
        if (
          typeof id !== "string" || !/^[0-9a-f]{64}$/.test(id) ||
          (envelope !== null && (typeof envelope !== "string" || envelope.length > 400000))
        )
          return reply({ error: "Invalid contact." }, 400);
        const result = await call(archive + "/contacts/" + id + "/card", token, { envelope }, "PUT");
        if (!result.ok) return reply({ error: "Could not save this contact." }, 503);
        out = reply({ ok: true });
      }
      if (action === "mark-read") {
        const ids = data.ids;
        if (
          !Array.isArray(ids) || !ids.length || ids.length > 500 ||
          !ids.every((id: unknown) => typeof id === "string" && /^[0-9a-f-]{36}$/i.test(id))
        )
          return reply({ error: "Invalid messages." }, 400);
        const result = await call(archive + "/messages/read", token, { ids });
        if (!result.ok) return reply({ error: "Could not update read status." }, 503);
        out = reply({ ok: true });
      }
      if (action === "phones") {
        const result = await call(archive + "/phones", token);
        if (!result.ok) return reply({ error: "Could not load your phones." }, 503);
        out = reply({ phones: (await result.json()).phones });
      }
      if (action === "phone-remove") {
        if (typeof data.id !== "string" || !/^[0-9a-f]{16}$/.test(data.id))
          return reply({ error: "Invalid phone." }, 400);
        const result = await call(archive + "/phones/" + data.id, token, undefined, "DELETE");
        if (!result.ok && result.status !== 404)
          return reply({ error: "Could not disconnect that phone." }, 503);
        out = reply({ ok: true });
      }
      if (action === "archive-erase") {
        const result = data.confirmedReset === true && !inbox
          ? await remote(archive + "/archive", token, undefined, "DELETE", { "x-pvault-reset": "2" })
          : await call(archive + "/archive", token, undefined, "DELETE");
        if (!result.ok) return reply({ error: "Could not erase the archive." }, 503);
        out = reply({ ok: true });
      }
      if (action === "pair-opened") {
        if (typeof data.token !== "string" || !/^[0-9a-f]{64}$/.test(data.token))
          return reply({ error: "Invalid phone token." }, 400);
        const result = await call(archive + "/pair/seen", data.token);
        if (!result.ok)
          return reply({ error: "Could not check the phone." }, 503);
        const state = await result.json();
        out = reply({ opened: state.opened === true, used: state.used === true, ready: state.ready === true });
      }
      out.cookies.set(productCookie, seal("product", player.id + ":" + token), {
        ...cookieOptions,
        maxAge: 86400,
      });
      return out;
    }
    if (action === "vault-reset-confirm") {
      // The emailed link is the proof, so it also works on a device that isn't signed in.
      const key = process.env.PAPAMO_PSMS_EXCHANGE_KEY?.trim();
      if (!key) return reply({ error: "The vault is unavailable." }, 503);
      if (typeof data.token !== "string" || !/^[0-9a-f]{64}$/.test(data.token))
        return reply({ error: "This link is incomplete. Open it from the email again." }, 400);
      const gone = (status: number) => status === 410
        ? reply({ error: "This link has expired or was already used." }, 410)
        : reply({ error: "Could not finish. Open the link again to retry." }, 503);
      const check = await remote(archive + "/auth/reset/confirm", key, { token: data.token, check: true });
      if (!check.ok) return gone(check.status);
      const { subject } = await check.json();
      // The link is spent last, so it can be used again if either service fails.
      const codes = await remote(autofillServer + "/v1/account/reset", autofillKey(key), { subject });
      if (!codes.ok) return gone(codes.status);
      const done = await remote(archive + "/auth/reset/confirm", key, { token: data.token });
      if (!done.ok) return gone(done.status);
      return reply({ subject });
    }
    if (action === "start") {
      if (!["google", "discord"].includes(data.provider))
        return reply({ error: "Unknown provider." }, 400);
      const r = await remote(identity + "/auth/social/start", undefined, {
        provider: data.provider,
        client: "web",
      });
      if (!r.ok) return reply({ error: "Sign-in provider unavailable." }, 503);
      const s = await r.json();
      if (new URL(s.authorizationUrl).protocol !== "https:")
        return reply({ error: "Invalid provider URL." }, 502);
      const out = reply({ url: s.authorizationUrl });
      out.cookies.set(attemptCookie, seal("attempt", s.pollToken), {
        ...cookieOptions,
        maxAge: 600,
      });
      return out;
    }
    let r: Response;
    if (action === "login" || action === "register") {
      r = await remote(identity + "/auth/" + action, undefined, {
        username: data.username,
        password: data.password,
        ...(action === "register" && data.email ? { email: data.email } : {}),
      });
    } else if (["poll", "email", "password"].includes(action)) {
      if (!attempt)
        return reply({ error: "Sign-in expired. Start again." }, 401);
      const step = action === "poll" ? "complete" : "complete-" + action;
      r = await remote(identity + "/auth/social/" + step, undefined, {
        pollToken: attempt,
        ...(action === "poll" ? {} : { [action]: data[action] }),
      });
      if (r.ok && action === "email") return reply({ pending: true });
      if (r.status === 202) {
        const state = await r.json();
        return reply({
          pending: true,
          requiresPassword: !!state.requiresPassword,
          requiresEmail: !!state.requiresEmail,
        });
      }
    } else return reply({ error: "Unknown action." }, 404);
    if (!r.ok) {
      const error = await r.json().catch(() => ({}));
      return reply(
        {
          error:
            typeof error.message === "string"
              ? error.message
              : "Sign-in failed. Check your details and try again.",
        },
        r.status,
      );
    }
    const result = await r.json();
    if (typeof result.token !== "string" || !result.player?.id)
      return reply({ error: "Unable to verify the sign-in." }, 502);
    const out = reply({ ok: true });
    out.cookies.delete(attemptCookie);
    out.cookies.delete(productCookie);
    out.cookies.set(sessionCookie, seal("session", result.token), {
      ...cookieOptions,
      expires: new Date(result.expiresAt),
    });
    return out;
  } catch {
    return reply(
      {
        error:
          "The account service could not complete this request. Please try again.",
      },
      503,
    );
  }
}
