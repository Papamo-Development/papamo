import { desktopReturn } from "../../desktop-return";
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
        "game",
        "desktop",
        "inbox",
        "phone-pair",
        "pair-opened",
        "phones",
        "phone-remove",
        "mark-read",
        "contact-cards",
        "contact-save",
        "message-update",
        "outbox",
        "outbox-send",
        "outbox-cancel",
        "admin-plans",
        "admin-plan-save",
        "admin-accounts",
        "admin-account-plan",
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
      const key = process.env.PAPAMO_PSMS_EXCHANGE_KEY?.trim();
      if (!key) return reply({ error: "The archive is unavailable." }, 503);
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
        if (!grant.ok) return reply({ error: "Could not connect pSMS." }, 503);
        const { token } = await grant.json();
        return reply({ url: finish(token) });
      }
      const stored = unseal(
        "product",
        req.cookies.get(productCookie)?.value,
      )?.split(":");
      let token = stored && stored[0] === player.id ? stored[1] : undefined;
      let me = token ? await remote(archive + "/me", token) : null;
      if (!me || me.status === 401) {
        const r = await remote(archive + "/auth/exchange", key, {
          subject: player.id,
          username: player.username,
        });
        if (!r.ok)
          return reply({ error: "Could not connect your archive." }, 503);
        token = (await r.json()).token;
        me = await remote(archive + "/me", token);
      }
      if (!me.ok || !token)
        return reply({ error: "Could not load your archive." }, 503);
      const usage = await me.json();
      let out = reply({ used: usage.used, limit: usage.limit });
      if (action === "inbox") {
        const offset = data.offset ?? 0;
        if (!Number.isSafeInteger(offset) || offset < 0 || offset > 2147483647)
          return reply({ error: "Invalid archive page." }, 400);
        const page = await remote(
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
        const result = await remote(archive + "/pair", token, {});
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
        const result = await remote(archive + "/messages/" + id, token, { starred, read }, "PATCH");
        if (!result.ok) return reply({ error: "Could not update this message." }, 503);
        out = reply({ ok: true });
      }
      if (action === "outbox") {
        const result = await remote(archive + "/outbox", token);
        if (!result.ok) return reply({ error: "Could not load your outbox." }, 503);
        const outbox = await result.json();
        out = reply({ messages: outbox.messages, computer_seen_at: outbox.computer_seen_at ?? null });
      }
      if (action === "outbox-send") {
        // Sealed with the archive key in the browser; the server never sees who or what.
        const envelope = data.envelope;
        if (typeof envelope !== "string" || !envelope.length || envelope.length > 16000)
          return reply({ error: "Invalid reply." }, 400);
        const result = await remote(archive + "/outbox", token, { envelope });
        if (result.status === 402) return reply({ error: "Replies are not included in your plan. See papamo.dev/sms#plans." }, 402);
        if (result.status === 429) return reply({ error: "Too many replies are waiting. Open pSMS on your Mac." }, 429);
        if (!result.ok) return reply({ error: "Could not queue this reply." }, 503);
        out = reply(await result.json());
      }
      if (action === "admin-plans") {
        const result = await remote(archive + "/admin/plans", token);
        if (result.status === 403) return reply({ error: "Only admins can edit plans." }, 403);
        if (!result.ok) return reply({ error: "Could not load plans." }, 503);
        out = reply(await result.json());
      }
      if (action === "admin-plan-save") {
        const { id, plan } = data;
        if (typeof id !== "string" || !/^[a-z]+$/.test(id) || !plan || typeof plan !== "object")
          return reply({ error: "Invalid plan." }, 400);
        const result = await remote(archive + "/admin/plans/" + id, token, plan, "PUT");
        if (result.status === 403) return reply({ error: "Only admins can edit plans." }, 403);
        if (result.status === 422) return reply({ error: "Check the plan's name, limits, price and perks." }, 422);
        if (!result.ok) return reply({ error: "Could not save this plan." }, 503);
        revalidatePath("/sms");
        out = reply(await result.json());
      }
      if (action === "admin-accounts") {
        const q = typeof data.q === "string" ? data.q.slice(0, 80) : "";
        const result = await remote(archive + "/admin/accounts?q=" + encodeURIComponent(q), token);
        if (result.status === 403) return reply({ error: "Only admins can manage accounts." }, 403);
        if (!result.ok) return reply({ error: "Could not load accounts." }, 503);
        out = reply(await result.json());
      }
      if (action === "admin-account-plan") {
        const { id, plan } = data;
        if (!Number.isSafeInteger(id) || typeof plan !== "string" || !/^[a-z]+$/.test(plan))
          return reply({ error: "Invalid change." }, 400);
        const result = await remote(archive + "/admin/accounts/" + id + "/plan", token, { plan }, "PUT");
        if (result.status === 403) return reply({ error: "Only admins can manage accounts." }, 403);
        if (!result.ok) return reply({ error: "Could not change this account's plan." }, 503);
        out = reply({ ok: true });
      }
      if (action === "outbox-cancel") {
        if (typeof data.id !== "string" || !/^[0-9a-f-]{36}$/i.test(data.id))
          return reply({ error: "Invalid reply." }, 400);
        const result = await remote(archive + "/outbox/" + data.id, token, undefined, "DELETE");
        if (!result.ok) return reply({ error: "That reply is already being sent." }, 409);
        out = reply({ ok: true });
      }
      if (action === "contact-cards") {
        const result = await remote(archive + "/contacts/cards", token);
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
        const result = await remote(archive + "/contacts/" + id + "/card", token, { envelope }, "PUT");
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
        const result = await remote(archive + "/messages/read", token, { ids });
        if (!result.ok) return reply({ error: "Could not update read status." }, 503);
        out = reply({ ok: true });
      }
      if (action === "phones") {
        const result = await remote(archive + "/phones", token);
        if (!result.ok) return reply({ error: "Could not load your phones." }, 503);
        out = reply({ phones: (await result.json()).phones });
      }
      if (action === "phone-remove") {
        if (typeof data.id !== "string" || !/^[0-9a-f]{16}$/.test(data.id))
          return reply({ error: "Invalid phone." }, 400);
        const result = await remote(archive + "/phones/" + data.id, token, undefined, "DELETE");
        if (!result.ok && result.status !== 404)
          return reply({ error: "Could not disconnect that phone." }, 503);
        out = reply({ ok: true });
      }
      if (action === "pair-opened") {
        if (typeof data.token !== "string" || !/^[0-9a-f]{64}$/.test(data.token))
          return reply({ error: "Invalid phone token." }, 400);
        const result = await remote(archive + "/pair/seen", data.token);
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
