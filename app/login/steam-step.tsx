"use client";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { BrandIcon } from "./brand-icons";

// /login?steam=1: where the 1.6 Competitive Steam group's bot sends a Steam account that has no
// Papamo account. The player signs in through Steam, which shows the account's name and avatar
// and proves it is theirs, and either gets a new account or links Steam to one they already have.
type Call = (action: string, data?: object) => Promise<Record<string, unknown>>;
type State = { linked: boolean; needsUsername: boolean };

export function SteamStep({
  username,
  busy,
  act,
  call,
  signIn,
  signingIn,
  onSteam,
}: {
  username?: string;
  busy: boolean;
  act: (fn: () => Promise<void>) => Promise<void>;
  call: Call;
  /** The normal sign-in form, and the progress of a sign-in that has started. */
  signIn: ReactNode;
  signingIn: boolean;
  /** Starts Steam sign-in: a new account, or the one this Steam already has. */
  onSteam: () => void;
}) {
  const [existing, setExisting] = useState(false),
    [state, setState] = useState<State | null>(null),
    [name, setName] = useState(username),
    [failed, setFailed] = useState(false),
    [linking, setLinking] = useState(false);
  const popup = useRef<Window | null>(null);

  const refresh = useCallback(async () => {
    const current = await call("steam-state");
    setState({ linked: current.linked === true, needsUsername: current.needsUsername === true });
  }, [call]);

  useEffect(() => {
    if (!username) return;
    let stopped = false;
    refresh().catch(() => !stopped && setFailed(true));
    return () => {
      stopped = true;
    };
  }, [username, refresh]);

  // Steam sign-in for linking runs in its own window; wait here until it is done.
  useEffect(() => {
    if (!linking) return;
    let stopped = false,
      timer: ReturnType<typeof setTimeout>;
    async function check() {
      try {
        const result = await call("steam-link-poll");
        if (stopped) return;
        if (result.ok) {
          popup.current?.close();
          setLinking(false);
          await refresh();
          return;
        }
        timer = setTimeout(check, 2500);
      } catch (e) {
        if (stopped) return;
        setLinking(false);
        void act(async () => {
          throw e;
        });
      }
    }
    timer = setTimeout(check, 1500);
    return () => {
      stopped = true;
      clearTimeout(timer);
    };
    // act changes on every render and only reports the error.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [linking, call, refresh]);

  function link() {
    const w = window.open("about:blank", "_blank");
    if (!w) {
      void act(async () => {
        throw Error("Allow the Steam sign-in window, then try again.");
      });
      return;
    }
    w.opener = null;
    popup.current = w;
    void act(async () => {
      try {
        w.location.replace(String((await call("steam-link-start")).url));
        setLinking(true);
      } catch (e) {
        w.close();
        throw e;
      }
    });
  }

  if (!username) {
    if (signingIn) return <div className="steam-step">{signIn}</div>;
    if (existing) {
      return (
        <div className="steam-step">
          <p>Sign in to the account you already have. You link Steam on the next step.</p>
          {signIn}
          <Button className="identity-link" disabled={busy} onClick={() => setExisting(false)}>
            Back
          </Button>
        </div>
      );
    }
    return (
      <div className="steam-step">
        <p>
          Steam asks you to confirm your account on its own page, with your Steam name and avatar. We never see your
          Steam password.
        </p>
        <div className="provider-row">
          <Button className="identity-primary" disabled={busy} onClick={onSteam}>
            <BrandIcon name="steam" />
            Continue with Steam
          </Button>
          <Button disabled={busy} onClick={() => setExisting(true)}>
            Link Steam to an account I already have
          </Button>
        </div>
        <p className="steam-hint">
          Continue with Steam creates your account, or signs you in if this Steam account already has one.
        </p>
      </div>
    );
  }

  if (failed) {
    return (
      <div className="steam-step">
        <p>Could not check your account. Reload this page to try again.</p>
      </div>
    );
  }
  if (!state) {
    return (
      <div className="steam-step">
        <p className="steam-wait">Checking your account…</p>
      </div>
    );
  }

  if (!state.linked) {
    return (
      <div className="steam-step">
        <p>You are signed in as {name}.</p>
        {linking ? (
          <>
            <p className="steam-wait">Finish signing in in the Steam window.</p>
            <Button
              onClick={() => {
                popup.current?.close();
                setLinking(false);
              }}
            >
              Cancel
            </Button>
          </>
        ) : (
          <>
            <Button className="identity-primary" disabled={busy} onClick={link}>
              <BrandIcon name="steam" />
              Link Steam to {name}
            </Button>
            <Button
              className="identity-link"
              disabled={busy}
              onClick={() =>
                void act(async () => {
                  await call("logout");
                  window.location.reload();
                })
              }
            >
              Use a different account
            </Button>
          </>
        )}
      </div>
    );
  }

  if (state.needsUsername) {
    return (
      <div className="steam-step">
        <p className="steam-done" role="status">
          Your Steam account is linked. Choose the name players will see.
        </p>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const chosen = String(new FormData(e.currentTarget).get("username") ?? "");
            void act(async () => {
              const saved = await call("steam-username", { username: chosen });
              setName(typeof saved.username === "string" ? saved.username : chosen);
              setState({ linked: true, needsUsername: false });
            });
          }}
        >
          <label>
            Username
            <Input
              name="username"
              autoComplete="username"
              minLength={3}
              maxLength={32}
              pattern="[A-Za-z0-9_]+"
              title="Letters, numbers and underscores"
              required
            />
          </label>
          <Button type="submit" className="identity-primary" disabled={busy}>
            Save username
          </Button>
        </form>
      </div>
    );
  }

  return (
    <div className="steam-step" role="status">
      <p className="steam-done">Your Steam account is linked to {name}.</p>
      <p>
        Go back to the queue channel in Steam and type <b>!add ph ws sea</b> (your servers, nearest first). The bot
        confirms the link there too.
      </p>
      <Button
        className="identity-primary"
        disabled={busy}
        onClick={() =>
          void act(async () => {
            window.location.assign(String((await call("game")).url));
          })
        }
      >
        Open 1.6 Competitive
      </Button>
    </div>
  );
}
