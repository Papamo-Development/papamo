// Phone half of pSMS pairing. The private setup arrives in the URL fragment,
// which browsers never send to the server, so this page needs no session.
const page = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Set up pSMS on iPhone</title><link rel="icon" href="/sms/icon.svg"><link rel="stylesheet" href="/psms-inbox/pair.css"><script type="module" src="/psms-inbox/pair.js"></script></head><body>
<main><div class="brand"><img src="/sms/icon.svg" alt="" width="36" height="36"><strong>pSMS</strong></div>
<h1>Set up pSMS<span class="phone-only"> on this iPhone</span></h1>
<div id="missing" hidden><p>This page needs the private setup from your pSMS inbox. On your computer, open <strong>Connect a phone</strong> and scan the QR code again.</p></div>
<ol id="steps" hidden>
<li><h2>Install Actions</h2><p>pSMS uses the free Actions app to encrypt each message on your iPhone.<span class="mac-only"> Install it on your iPhone.</span></p><a class="button" href="https://apps.apple.com/app/id1586435171">Get Actions from the App Store</a></li>
<li><h2>Copy your setup</h2><p>It holds your upload credential and archive key. Paste it only into the pSMS shortcut.</p><label class="server" for="region">Upload server</label><select id="region"><option value="na">North America</option><option value="sg">Singapore</option><option value="ws">Warsaw</option><option value="sa">South America</option></select><p id="region-note" role="status">Checking which server you can reach…</p><button id="copy" class="primary">Copy setup</button><p id="copied" role="status"></p></li>
<li><h2>Add the pSMS shortcut</h2><p class="phone-only">Tap <strong>Set Up Shortcut</strong>, paste into the question, then tap <strong>Add Shortcut</strong>. If Shortcuts says you already have pSMS, choose <strong>Replace</strong>.</p><p class="mac-only">Shortcuts opens on this Mac. Click <strong>Set Up Shortcut</strong>, paste, then <strong>Add Shortcut</strong>. It syncs to your iPhone through iCloud. If Shortcuts says you already have pSMS, choose <strong>Replace</strong>.</p><a class="button primary" id="add" href="https://www.icloud.com/shortcuts/8d0e8936f2f4450e81862dca05493c7c">Add pSMS shortcut</a><img class="shot phone-only" src="/images/psms/pair-phone-2.png" alt="Configure This Shortcut with the setup pasted in and the Add Shortcut button" width="359" height="695" loading="lazy"></li>
<li><h2>Run it once</h2><p><span class="mac-only">On your iPhone, open Shortcuts and tap <strong>pSMS</strong> once it appears. </span><span class="phone-only">In Shortcuts, tap</span> <span class="phone-only"><strong>pSMS</strong>. </span>Allow Actions, then allow the connection to <strong id="run-host">na.sms.papamo.dev</strong>. Your computer shows a check mark when it arrives.</p><img class="shot" src="/images/psms/pair-phone-3.png" alt="The prompt asking to allow pSMS to connect, with Allow on the right" width="359" height="695" loading="lazy"></li>
<li><h2>Turn on the automation</h2><p><span class="mac-only">On your iPhone, i</span><span class="phone-only">I</span>n Shortcuts → <strong>Automation</strong>, open the pSMS message automation, choose <strong>Run Immediately</strong> and turn it on.</p></li>
</ol></main></body></html>`;

export function GET() {
  return new Response(page, {
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "no-store",
      "Referrer-Policy": "no-referrer",
      "X-Content-Type-Options": "nosniff",
      "Content-Security-Policy":
        "default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'; connect-src 'self' https://na.sms.papamo.dev https://sg.sms.papamo.dev https://ws.sms.papamo.dev https://sa.sms.papamo.dev; frame-ancestors 'none'; base-uri 'none'; form-action 'none'",
    },
  });
}
