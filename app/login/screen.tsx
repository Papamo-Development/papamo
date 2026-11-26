"use client";
import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import Link from "next/link";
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
export default function Login({
  username,
  registering,
}: {
  username?: string;
  registering: boolean;
}) {
  const [register, setRegister] = useState(registering),
    [busy, setBusy] = useState(false),
    [step, setStep] = useState(""),
    [notice, setNotice] = useState(""),
    [usage, setUsage] = useState("");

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
    if (!username) return;
    let sequence = 0;
    async function returnToDesktop() {
      if (window.location.hash === "#browser-autofill") {
        window.location.replace("/sms/inbox#autofill");
        return;
      }
      const attempt = ++sequence;
      const params = new URLSearchParams(window.location.hash.slice(1));
      if (!params.has("desktop")) return;
      try {
        const { url } = await call("desktop", {
          port: params.get("desktop"),
          state: params.get("state"),
          key: params.get("key"),
        });
        if (attempt === sequence) window.location.replace(url);
      } catch {
        if (attempt === sequence)
          setNotice(
            "Could not return to pSMS. Start sign-in again in the desktop app.",
          );
      }
    }
    void returnToDesktop();
    window.addEventListener("hashchange", returnToDesktop);
    return () => {
      sequence++;
      window.removeEventListener("hashchange", returnToDesktop);
    };
  }, [username]);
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
  return (
    <main className="identity-shell">
      <header>
        <Link href="/">Papamo Software</Link>
      </header>
      <section>
        <h1>
          {username
            ? "Your Papamo account"
            : register
              ? "Create your account"
              : "Sign in to Papamo"}
        </h1>
        <p>
          {username
            ? "Signed in as " + username
            : "One account for 1.6 Competitive and pSMS."}
        </p>
        {username ? (
          <>
            <Button
              disabled={busy}
              onClick={() =>
                act(async () => {
                  const v = await call("game");
                  window.location.assign(v.url);
                })
              }
            >
              Open 1.6 Competitive ↗
            </Button>
            <Button
              disabled={busy}
              onClick={() =>
                act(async () => {
                  const v = await call("archive");
                  setUsage(
                    v.limit === null
                      ? v.used.toLocaleString() + " messages stored · Unlimited"
                      : v.used.toLocaleString() +
                          " of " +
                          v.limit.toLocaleString() +
                          " messages stored",
                  );
                })
              }
            >
              View pSMS usage
            </Button>
            <p role="status">{usage}</p>
            <a href="/sms/inbox">Open hosted inbox</a>
            <a id="browser-autofill" href="/sms/inbox#autofill">
              Manage browser autofill
            </a>
            <Button
              onClick={() =>
                act(async () => {
                  await call("logout");
                  signed();
                })
              }
            >
              Sign out
            </Button>
          </>
        ) : step ? (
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
            <Button
              onClick={() => {
                popup.current?.close();
                setStep("");
              }}
            >
              Cancel sign-in
            </Button>
          </>
        ) : (
          <>
            <div className="provider-row">
              {["Google", "Discord"].map((v) => (
                <Button
                  key={v}
                  disabled={busy}
                  onClick={() => social(v.toLowerCase())}
                >
                  Continue with {v}
                </Button>
              ))}
            </div>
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
                  autoComplete={register ? "new-password" : "current-password"}
                  minLength={8}
                  required
                />
              </label>
              <Button
                type="submit"
                className="identity-primary"
                disabled={busy}
              >
                {register ? "Create account" : "Sign in"}
              </Button>
            </form>
            <Button
              className="identity-link"
              onClick={() => {
                setRegister(!register);
                setNotice("");
              }}
            >
              {register
                ? "Already registered? Sign in"
                : "Create a Papamo account"}
            </Button>
          </>
        )}
        <div role="status">{notice}</div>
      </section>
    </main>
  );
}
