const page = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Delete everything · pVault</title><link rel="icon" href="/vault/icon.svg"><link rel="stylesheet" href="/psms-inbox/inbox.css"><link rel="stylesheet" href="/psms-inbox/vault.css"><script type="module" src="/psms-inbox/reset.js"></script></head><body>
<main class="pv-doom-page"><form id="doom" class="pv-setup pv-gate pv-doom"><div class="pv-doom-mark"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3 2 20h20zM12 10v4M12 17v.01" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></div><h1 id="title" tabindex="-1">This destroys your vault</h1><p id="help">Forever. Nobody can bring it back, not even Papamo.</p><ul id="list" class="pv-doom-list"><li>Every password</li><li>Every authenticator</li><li>Every message and contact</li><li>Every connected phone</li></ul><label id="typed">Type DELETE to confirm<input id="word" autocomplete="off" autocapitalize="characters" spellcheck="false" required></label><p id="error" class="pv-gate-note" data-error="true" role="alert"></p><div class="pv-actions"><a class="button" id="keep" href="/vault/passwords">Keep my vault</a><button id="destroy" class="pv-doom-button" disabled>Delete everything</button></div></form></main></body></html>`;

// The link's secret is in the fragment, so it never reaches a server log. Opening the page deletes
// nothing: mail scanners open links too.
export function GET() {
  return new Response(page, {
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "private, no-store",
      "Referrer-Policy": "no-referrer",
      "X-Content-Type-Options": "nosniff",
      "Content-Security-Policy":
        "default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'",
    },
  });
}
