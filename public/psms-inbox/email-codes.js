// Connected inboxes: each email address gets a connector address of its own, so pAutofill can
// show which inbox a code came to. Used by vault setup and by Settings.
const make = (tag, css = "", ...children) => {
  const node = document.createElement(tag);
  node.className = css;
  node.append(...children);
  return node;
};
const GMAIL = "https://accounts.google.com/AccountChooser?continue=https%3A%2F%2Fmail.google.com%2Fmail%2F%23settings%2Ffwdandpop";
const OUTLOOK = "https://outlook.live.com/mail/options/mail/forwarding?deeplink=mail%2F";
const CONFIRMATION = /^https:\/\/(mail-settings|mail)\.google\.com\/mail\/vf-(?:[A-Za-z0-9_=-]+|(?:%5B|\[)[A-Za-z0-9_=-]+(?:%5D|\])-[A-Za-z0-9_=-]+)$/;
const link = (href, text) => {
  const a = make("a", "", text);
  a.href = href;
  a.target = "_blank";
  a.rel = "noopener noreferrer";
  return a;
};
// The long random part is cut short to keep one line; the domain stays.
const oneLine = (address) => {
  const at = address.lastIndexOf("@");
  const small = make("small", "one-line", make("span", "", address.slice(0, at)), make("span", "", address.slice(at)));
  small.title = address;
  return small;
};
const base64 = (bytes) => btoa(String.fromCharCode(...new Uint8Array(bytes)));
const unbase64 = (text) => Uint8Array.from(atob(text), (c) => c.charCodeAt(0));

// The receiver encrypts Gmail's confirmation link for this key, as it does for the extension.
export async function openEnvelope(packet, privateKey) {
  const key = await crypto.subtle.unwrapKey("raw", unbase64(packet.key), privateKey, "RSA-OAEP", "AES-GCM", false, ["decrypt"]);
  const clear = await crypto.subtle.decrypt({ name: "AES-GCM", iv: unbase64(packet.iv) }, key, unbase64(packet.cipher));
  return JSON.parse(new TextDecoder().decode(clear));
}

// Fills `box` for the account `subject`. `changed` hears how many inboxes are connected and
// whether another is being added.
export function emailCodes(box, subject, changed = () => {}) {
  const items = new Map();
  let keys, until = 0, watching = false;
  const list = make("div", "email-inboxes");
  const status = make("p", "email-status");
  status.setAttribute("role", "status");
  const input = make("input");
  input.type = "email";
  input.required = true;
  input.maxLength = 254;
  input.autocomplete = "email";
  const connect = make("button", "primary", "Connect email");
  const cancel = make("button", "", "Cancel");
  const another = make("button", "email-another", "Add another email");
  cancel.type = another.type = "button";
  const form = make("form", "email-form", make("label", "", "Email address", input), make("div", "", connect, cancel));
  form.hidden = another.hidden = true;
  box.replaceChildren(list, another, form, status);
  const say = (text) => { status.textContent = text; };

  async function call(action, body) {
    return fetch("/api/vault", {
      method: "POST",
      cache: "no-store",
      redirect: "error",
      credentials: "same-origin",
      signal: AbortSignal.timeout(30000),
      headers: { "x-vault-action": action, "x-pvault-subject": subject },
      body: body && JSON.stringify(body),
    });
  }
  // The form shows for the first inbox, then only when asked for.
  function adding(open) {
    form.hidden = !open && items.size > 0;
    another.hidden = !form.hidden;
    cancel.hidden = !items.size;
    changed(items.size, !form.hidden);
  }
  // One line per inbox. It opens to the connector address and how to forward to it.
  function show(inbox) {
    const copy = make("button", "", "Copy"), remove = make("button", "email-remove", "Remove");
    copy.type = remove.type = "button";
    copy.setAttribute("aria-label", "Copy the connector address for " + inbox.email);
    remove.setAttribute("aria-label", "Remove " + inbox.email);
    copy.onclick = () => navigator.clipboard.writeText(inbox.address)
      .then(() => { copy.textContent = "Copied"; }, () => say("Select the address to copy it."));
    remove.onclick = () => void drop(inbox, remove);
    const confirmation = make("li", "", "Google’s confirmation link appears here.");
    confirmation.setAttribute("role", "status");
    const gmail = make("ol", "",
      make("li", "", link(GMAIL, "Open Gmail settings ↗"), " and add this address."),
      confirmation,
      make("li", "", "Create a filter that forwards your codes here."));
    const outlook = make("p", "", link(OUTLOOK, "Open Outlook forwarding ↗"), " and paste this address. It forwards all your mail.");
    const isGmail = /@(gmail|googlemail)\.com$/.test(inbox.email);
    const isOutlook = /@(outlook|hotmail|live|msn)\.[a-z.]+$/.test(inbox.email);
    const steps = isGmail ? [gmail] : isOutlook ? [outlook] : [
      make("details", "", make("summary", "", "Forward from Gmail"), gmail),
      make("details", "", make("summary", "", "Forward from Outlook.com"), outlook),
    ];
    const name = make("summary", "", make("strong", "", inbox.email));
    name.title = inbox.email;
    const item = make("details", "email-inbox", name,
      make("div", "email-steps", make("div", "email-address", oneLine(inbox.address), copy), ...steps, remove));
    item.name = "email-inbox";
    item.ontoggle = () => { if (item.open && !isOutlook) void watch(); };
    items.get(inbox.email)?.item.remove();
    items.set(inbox.email, { item, confirmation });
    list.append(item);
    return item;
  }
  async function drop(inbox, button) {
    if (!confirm("Remove " + inbox.email + "? Its connector address stops working for good. Turn off forwarding in your email provider too.")) return;
    button.disabled = true;
    try {
      const response = await call("remove-inbox", { email: inbox.email });
      if (!response.ok && response.status !== 404) throw Error();
      items.get(inbox.email)?.item.remove();
      items.delete(inbox.email);
      adding(!form.hidden);
      say("Removed " + inbox.email + ".");
      (another.hidden ? input : another).focus();
    } catch {
      button.disabled = false;
      say("Could not remove " + inbox.email + ". Try again.");
    }
  }
  // Watches for Gmail's confirmation, for any of the inboxes, until 15 minutes after the last
  // one was opened. Asking also tells the receiver to expect one.
  async function watch() {
    until = Date.now() + 15 * 60_000;
    if (watching) return;
    watching = true;
    try {
      keys ??= await crypto.subtle.generateKey(
        { name: "RSA-OAEP", modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: "SHA-256" },
        false, ["wrapKey", "unwrapKey"]);
      const publicKey = base64(await crypto.subtle.exportKey("spki", keys.publicKey));
      while (box.contains(list) && box.isConnected && Date.now() < until) {
        if (document.visibilityState === "visible" && box.checkVisibility()) {
          const event = await call("inbox-confirmation", { publicKey })
            .then(async (r) => r.status === 200 ? openEnvelope(await r.json(), keys.privateKey) : null)
            .catch(() => null);
          const found = event?.kind === "gmail-confirmation" && CONFIRMATION.test(event.value) && items.get(event.inbox);
          if (found && found.link !== event.value) {
            found.link = event.value;
            found.confirmation.replaceChildren(link(event.value, "Confirm on Google ↗"));
            found.item.open = true;
          }
        }
        await new Promise((done) => setTimeout(done, 6000));
      }
    } finally {
      watching = false;
    }
    for (const found of items.values()) if (!found.link) {
      const again = make("button", "", "Check again");
      again.type = "button";
      again.onclick = () => {
        found.confirmation.textContent = "Google’s confirmation link appears here.";
        void watch();
      };
      found.confirmation.replaceChildren("No link yet. ", again);
    }
  }
  another.onclick = () => { say(""); adding(true); input.focus(); };
  cancel.onclick = () => { say(""); input.value = ""; adding(false); another.focus(); };
  form.onsubmit = async (event) => {
    event.preventDefault();
    connect.disabled = true;
    say("");
    try {
      const response = await call("add-inbox", { email: input.value.trim() });
      if (response.status === 400) return say("Enter an email address you receive codes on.");
      if (response.status === 422) return say("You’ve connected the most inboxes an account can have. Remove one first.");
      if (!response.ok) throw Error();
      const item = show(await response.json());
      input.value = "";
      adding(false);
      item.open = true;
      item.querySelector("button").focus();
    } catch {
      say("Could not connect this email. Try again.");
    } finally {
      connect.disabled = false;
    }
  };
  void (async () => {
    try {
      const response = await call("inboxes");
      if (!response.ok) throw Error();
      for (const inbox of (await response.json()).inboxes) show(inbox);
    } catch {
      say("Could not load your connected inboxes.");
    }
    adding(false);
  })();
}
