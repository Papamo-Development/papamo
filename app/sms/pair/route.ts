// Phone half of pSMS pairing. The private setup arrives in the URL fragment,
// which browsers never send to the server, so this page needs no session.
const page = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Set up pSMS on iPhone</title><link rel="icon" href="/sms/icon.svg"><link rel="stylesheet" href="/psms-inbox/pair.css"><script type="module" src="/psms-inbox/pair.js"></script></head><body>
<main><div class="brand"><img src="/sms/icon.svg" alt="" width="36" height="36"><strong>pSMS</strong></div>
<h1>Set up pSMS on this iPhone</h1>
<div id="missing" hidden><p>This page needs the private setup from your pSMS inbox. On your computer, open <strong>Connect a phone</strong> and scan the QR code again.</p></div>
<ol id="steps" hidden>
<li><h2>Install Actions</h2><p>pSMS uses the free Actions app to encrypt each message on your iPhone.</p><a class="button" href="https://apps.apple.com/app/id1586435171">Get Actions from the App Store</a></li>
<li><h2>Copy your setup</h2><p>It holds your upload credential and archive key. Paste it only into the pSMS shortcut.</p><label class="server" for="region">Upload server</label><select id="region"><option value="na">North America</option><option value="sg">Singapore</option><option value="ws">Warsaw</option><option value="sa">South America</option></select><p id="region-note" role="status">Checking which server this iPhone can reach…</p><button id="copy" class="primary">Copy setup</button><p id="copied" role="status"></p></li>
<li><h2>Add the pSMS shortcut</h2><p>Tap <strong>Set Up Shortcut</strong>, paste into the question, then tap <strong>Add Shortcut</strong>.</p><a class="button primary" id="add" href="https://www.icloud.com/shortcuts/8d0e8936f2f4450e81862dca05493c7c">Add pSMS shortcut</a></li>
<li><h2>Run it once</h2><p>In Shortcuts, tap <strong>pSMS</strong>. Allow Actions, then allow the connection to <strong id="run-host">na.sms.papamo.dev</strong>. Your computer shows a check mark when it arrives.</p></li>
<li><h2>Turn on the automation</h2><p>In Shortcuts → <strong>Automation</strong>, open the pSMS message automation, choose <strong>Run Immediately</strong> and turn it on.</p></li>
</ol></main></body></html>`;

export function GET() {
  return new Response(page, {
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "no-store",
      "Referrer-Policy": "no-referrer",
      "X-Content-Type-Options": "nosniff",
      "Content-Security-Policy":
        "default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'; connect-src https://na.sms.papamo.dev https://sg.sms.papamo.dev https://ws.sms.papamo.dev https://sa.sms.papamo.dev; frame-ancestors 'none'; base-uri 'none'; form-action 'none'",
    },
  });
}
