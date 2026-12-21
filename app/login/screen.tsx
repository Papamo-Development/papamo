"use client";
import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ChevronLeft } from "lucide-react";
import { DownloadButton } from "../sms/download-button";
import { SiteHeader } from "../site-chrome";
import { SteamStep } from "./steam-step";
import { BrandIcon } from "./brand-icons";
import "./style.css";
async function call(action: string, data: object = {}) {
  const r = await fetch("/login/api/" + action, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(data),
  });
  const value = await r.json();
  if (!r.ok) throw Error(value.error || "Unable to connect.");
  return value;
}
const purpose: Record<string, string> = {
  psms: "Use your Papamo account.",
  pvault: "Use your Papamo account.",
  "psms-plus": "Sign in to upgrade to pVault Plus.",
  pautofill: "Sign in to connect pAutofill.",
};
export default function Login({
  username,
  registering,
  product,
  steam = false,
}: {
  username?: string;
  registering: boolean;
  product?: string;
  /** /login?steam=1: where the Steam group's bot sends a Steam account that has no account yet. */
  steam?: boolean;
}) {
  // Registration is its own page, /register, with this same layout.
  const register = registering;
  const [busy, setBusy] = useState(false),
    [step, setStep] = useState(""),
    [notice, setNotice] = useState("");

  const popup = useRef<Window | null>(null);
  async function act(fn: () => Promise<void>) {
    setBusy(true);
    setNotice("");
    try {
      await fn();
    } catch (e) {
      setNotice(e instanceof Error ? e.message : "Connection failed.");
    } finally {
      setBusy(false);
    }
  }
  function signed() {
    popup.current?.close();
    window.location.reload();
  }
  useEffect(() => {
    if (step !== "poll") return;
    let stopped = false,
      timer: ReturnType<typeof setTimeout>;
    async function check() {
      try {
        const v = await call("poll");
        if (stopped) return;
        if (v.ok) {
          signed();
          return;
        }
        if (v.requiresEmail || v.requiresPassword) {
          setStep(v.requiresEmail ? "email" : "password");
          return;
        }
        timer = setTimeout(check, 2500);
      } catch (e) {
        if (!stopped) {
          setStep("");
          setNotice(e instanceof Error ? e.message : "Sign-in failed.");
        }
      }
    }
    timer = setTimeout(check, 1500);
    return () => {
      stopped = true;
      clearTimeout(timer);
    };
  }, [step]);
  useEffect(() => {
    // The Steam step stays on this page after sign-in, to confirm the link.
    if (!username || steam) return;
    let sequence = 0;
    async function returnToDesktop() {
      if (window.location.hash === "#browser-autofill") {
        window.location.replace("/sms/inbox#autofill");
        return;
      }
      const attempt = ++sequence;
      const params = new URLSearchParams(window.location.hash.slice(1));
      // pSMS for Mac opens #desktop=port, the pAutofill app #pautofill-desktop=port.
      const app = params.has("desktop")
        ? "desktop"
        : params.has("pautofill-desktop")
          ? "pautofill-desktop"
          : null;
      if (!app) {
        window.location.replace("/vault?tab=messages");
        return;
      }
      const name = app === "desktop" ? "pVault" : "pAutofill";
      try {
        const { url } = await call(app, {
          port: params.get(app),
          sync: app === "desktop" && params.get("sync") === "2",
          state: params.get("state"),
          key: params.get("key"),
        });
        if (attempt === sequence) window.location.replace(url);
      } catch (e) {
        if (attempt === sequence)
          setNotice(
            (e instanceof Error && app === "pautofill-desktop"
              ? e.message + " "
              : "Could not return to " + name + ". ") +
              "Start sign-in again in the desktop app.",
          );
      }
    }
    void returnToDesktop();
    window.addEventListener("hashchange", returnToDesktop);
    return () => {
      sequence++;
      window.removeEventListener("hashchange", returnToDesktop);
    };
  }, [username, steam]);
  function social(provider: string) {
    const w = window.open("about:blank", "_blank");
    if (!w) {
      setNotice("Allow the sign-in window, then try again.");
      return;
    }
    w.opener = null;
    popup.current = w;
    void act(async () => {
      try {
        const v = await call("start", { provider });
        w.location.replace(v.url);
        setStep("poll");
      } catch (e) {
        w.close();
        throw e;
      }
    });
  }
  const vault = product === "psms" || product === "pvault";
  const query = product ? "?product=" + encodeURIComponent(product) : "";
  // Desktop apps pass their return address in the fragment; keep it across the two pages.
  const go = (path: string) => (e: React.MouseEvent) => {
    e.preventDefault();
    window.location.assign(path + query + window.location.hash);
  };
  const providers = (vault ? ["Google", "Discord"] : ["Google", "Discord", "Steam"]) as ("Google" | "Discord" | "Steam")[];
  // Icons alone on the account pages; pVault keeps the names beside them.
  const providerRow = (
    <div className="provider-row">
      {providers.map((v) => (
        <Button
          key={v}
          type="button"
          className={"provider-" + v.toLowerCase()}
          aria-label={"Continue with " + v}
          title={"Continue with " + v}
          disabled={busy}
          onClick={() => social(v.toLowerCase())}
        >
          <BrandIcon name={v.toLowerCase() as Lowercase<typeof v>} />
          {vault && v}
        </Button>
      ))}
    </div>
  );
  const signIn = step ? (
        <>
          <p>
            {step === "poll"
              ? "Finish signing in in the provider window."
              : step === "email"
                ? "Add an email address to complete your account."
                : "Enter your existing account password to confirm the link."}
          </p>
          {step !== "poll" && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const value = new FormData(e.currentTarget).get("value");
                void act(async () => {
                  const r = await call(step, { [step]: value });
                  if (r.ok) signed();
                  else setStep("poll");
                });
              }}
            >
              <label>
                {step === "email" ? "Email" : "Password"}
                <Input name="value" type={step} required />
              </label>
              <Button type="submit" disabled={busy}>
                Continue
              </Button>
            </form>
          )}
          {!vault && <Button
            onClick={() => {
              popup.current?.close();
              setStep("");
            }}
          >
            Cancel sign-in
          </Button>}
        </>
      ) : (
        <>
          {vault && providerRow}
          {vault && (
            <div className="identity-or">
              <span>or with a username</span>
            </div>
          )}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const d = new FormData(e.currentTarget);
              void act(async () => {
                await call(
                  register ? "register" : "login",
                  Object.fromEntries(d),
                );
                signed();
              });
            }}
          >
            <label>
              Username
              <Input
                autoComplete="username"
                name="username"
                minLength={3}
                maxLength={32}
                required
              />
            </label>
            {register && (
              <label>
                Email (optional)
                <Input autoComplete="email" type="email" name="email" />
              </label>
            )}
            <label>
              Password
              <Input
                name="password"
                type="password"
                autoComplete={
                  register ? "new-password" : "current-password"
                }
                minLength={8}
                required
              />
            </label>
            {!vault && (
              <p className="identity-caption">
                {register ? "You can also create an account with" : "Or sign in with"}
              </p>
            )}
            {!vault && providerRow}
            {vault ? (
              <Button type="submit" className="identity-primary" disabled={busy}>
                {register ? "Create account" : "Sign in"}
              </Button>
            ) : (
              <Button
                type="submit"
                className="identity-go"
                aria-label={register ? "Create account" : "Sign in"}
                disabled={busy}
              >
                <ArrowRight aria-hidden="true" />
              </Button>
            )}
          </form>
          {!steam && (!vault || !register) && <p className="identity-switch">
            <a className="identity-link" href={(register ? "/login" : "/register") + query} onClick={go(register ? "/login" : "/register")}>
              {vault
                ? "Create a Papamo account"
                : register ? "Already have an account?" : "Create account"}
            </a>
          </p>}
        </>
  );
  const form = (
    <section className={vault ? "vault-login-form" : "identity-card"} aria-labelledby="identity-heading">
      {vault && <Image src="/vault/icon.svg" alt="" width={68} height={68} priority unoptimized />}
      <h1 id="identity-heading">
        {steam
          ? "Link your Steam"
          : username
          ? "Continuing sign-in…"
          : register
            ? "Create your account"
            : vault ? "Sign in to pVault" : "Sign in"}
      </h1>
      <p className="identity-lede">
        {steam
          ? "Queue for 1.6 Competitive from the Steam group chat."
          : username
          ? "Signed in as " + username
          : vault && register ? "Create a Papamo account to use pVault."
          : (product && purpose[product]) ||
            "One account for 1.6 Competitive, pVault and pAutofill."}
      </p>
      {steam ? (
        <SteamStep
          username={username}
          busy={busy}
          act={act}
          call={call}
          signIn={signIn}
          signingIn={Boolean(step)}
          onSteam={() => social("steam")}
        />
      ) : username ? (
        <a href="/vault?tab=messages">Continue to inbox</a>
      ) : (
        signIn
      )}
      <div role="status" className="identity-notice">
        {notice}
      </div>
    </section>
  );
  if (vault) {
    return (
      <main className="vault-login">
        {step ? (
          <button
            className="vault-back"
            aria-label="Back"
            disabled={busy}
            onClick={() => {
              popup.current?.close();
              setStep("");
              setNotice("");
            }}
          >
            <ChevronLeft aria-hidden="true" />
          </button>
        ) : register ? (
          <a className="vault-back" href={"/login" + query} onClick={go("/login")} aria-label="Back">
            <ChevronLeft aria-hidden="true" />
          </a>
        ) : (
          <a className="vault-back" href="/vault" aria-label="Back">
            <ChevronLeft aria-hidden="true" />
          </a>
        )}
        {form}
        <DownloadButton className="vault-download" label="Download app" />
      </main>
    );
  }
  return (
    <main className="identity-shell identity-page">
      <Image
        src="/images/papamo-hero.webp"
        alt=""
        fill
        priority
        sizes="100vw"
        className="identity-backdrop"
      />
      <div className="identity-shade" />
      <SiteHeader />
      <div className={"identity-layout shell" + (register && !steam ? " identity-layout-register" : "")}>
        {register && !steam && (
          <p className="identity-title" aria-hidden="true">
            Create an account
          </p>
        )}
        {form}
      </div>
      <footer className="identity-footer shell">
        <nav aria-label="Help and legal">
          <a href="mailto:info@papamo.dev">Support</a>
          <Link href="/privacy">Privacy Policy</Link>
          <Link href="/terms">Terms &amp; Conditions</Link>
          <Link href="/docs">Docs</Link>
        </nav>
        <p>© {new Date().getFullYear()} Papamo Software. All rights reserved.</p>
      </footer>
    </main>
  );
}
