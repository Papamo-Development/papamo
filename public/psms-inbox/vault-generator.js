function random(n) {
  const limit = 2 ** 32 - (2 ** 32 % n);
  for (;;) {
    const v = crypto.getRandomValues(new Uint32Array(1))[0];
    if (v < limit) return v % n;
  }
}
const pick = (s) => s[random(s.length)];
export function characters(n, enabled, minNumbers, minSpecial, avoid) {
  if (!Number.isInteger(n) || n < 5 || n > 128)
    throw Error("Choose 5 to 128 characters.");
  const sets = [
    "ABCDEFGHIJKLMNOPQRSTUVWXYZ",
    "abcdefghijklmnopqrstuvwxyz",
    "0123456789",
    "!@#$%^&*",
  ].map((s, i) => (enabled[i] ? (avoid ? s.replace(/[Il1Oo0]/g, "") : s) : ""));
  const all = sets.join("");
  if (!all) throw Error("Select a character set.");
  const result = [];
  sets.forEach((set, i) => {
    if (!set) return;
    const count = [1, 1, minNumbers, minSpecial][i];
    if (!Number.isInteger(count) || count < 0 || count > n)
      throw Error("Check the minimum counts.");
    for (let j = 0; j < count; j++) result.push(pick(set));
  });
  if (result.length > n)
    throw Error("Reduce the minimum counts or increase the length.");
  while (result.length < n) result.push(pick(all));
  for (let i = n - 1; i > 0; i--) {
    const j = random(i + 1);
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result.join("");
}
export function phrase(n, list, separator, capital, number) {
  if (!Number.isInteger(n) || n < 3 || n > 24)
    throw Error("Choose 3 to 24 words.");
  const at = number ? random(n) : -1;
  return Array.from({ length: n }, (_, i) => {
    const word = pick(list);
    return (
      (capital ? word[0].toUpperCase() + word.slice(1) : word) +
      (at === i ? random(10) : "")
    );
  }).join(separator);
}
export async function generator(target, copy) {
  const { generatorWords } = await import("./recovery-kit.js");
  if (!target.isConnected) return;
  const dialog = document.createElement("dialog");
  dialog.className = "pv-dialog pv-generator";
  dialog.setAttribute("aria-label", "Password generator");
  dialog.innerHTML = `<div class="pv-heading"><h2>Password generator</h2><button data-close aria-label="Close">×</button></div>
  <div class="pv-toggle"><button aria-pressed="true">Password</button><button aria-pressed="false">Passphrase</button></div>
  <div class="pv-preview"><output></output><button title="Regenerate" aria-label="Regenerate">⟳</button><button title="Copy" aria-label="Copy">⧉</button></div>
  <div class="pv-options"><label>Length<input type="number" min="5" max="128" value="14"></label><small>5–128 characters. Use 14 or more for a strong password.</small>
  <div class="pv-actions"><label><input type="checkbox" checked>A–Z</label><label><input type="checkbox" checked>a–z</label><label><input type="checkbox" checked>0–9</label><label><input type="checkbox">!@#$%^&amp;*</label></div>
  <div class="pv-columns"><label>Minimum numbers<input type="number" min="0" max="128" value="1"></label><label>Minimum special<input type="number" min="0" max="128" value="0"></label></div>
  <label><input type="checkbox">Avoid ambiguous characters</label></div>
  <div class="pv-options" hidden><label>Words<input type="number" min="3" max="24" value="8"></label><small>3–24 words. Use 8 or more for a strong passphrase.</small>
  <label>Separator<select><option value="-">Hyphen</option><option value=" ">Space</option><option value=".">Period</option><option value="_">Underscore</option></select></label>
  <label><input type="checkbox">Capitalize words</label><label><input type="checkbox">Include a number</label></div>
  <button class="primary">Use this password</button>`;
  document.body.append(dialog);
  const [close, chars, words, again, clip, use] =
    dialog.querySelectorAll("button");
  const [
    length,
    upper,
    lower,
    digits,
    symbols,
    nums,
    special,
    similar,
    count,
    capital,
    number,
  ] = dialog.querySelectorAll("input");
  const [a, b] = dialog.querySelectorAll(".pv-options"),
    out = dialog.querySelector("output");
  let pass = false,
    value = "";
  function update() {
    nums.disabled = !digits.checked;
    special.disabled = !symbols.checked;
    try {
      value = pass
        ? phrase(
            +count.value,
            generatorWords,
            dialog.querySelector("select").value,
            capital.checked,
            number.checked,
          )
        : characters(
            +length.value,
            [upper, lower, digits, symbols].map((x) => x.checked),
            +nums.value,
            +special.value,
            similar.checked,
          );
      out.replaceChildren(
        ...Array.from(value, (c) => {
          const span = document.createElement("span");
          span.textContent = c;
          span.className = /\d/.test(c)
            ? "pv-digit"
            : /[A-Za-z]/.test(c)
              ? ""
              : "pv-special";
          return span;
        }),
      );
    } catch (e) {
      value = "";
      out.textContent = e.message;
    }
    use.disabled = clip.disabled = !value;
  }
  function mode(v) {
    pass = v;
    a.hidden = v;
    b.hidden = !v;
    chars.setAttribute("aria-pressed", String(!v));
    words.setAttribute("aria-pressed", String(v));
    use.textContent = v ? "Use this passphrase" : "Use this password";
    update();
  }
  chars.onclick = () => mode(false);
  words.onclick = () => mode(true);
  close.onclick = () => dialog.close();
  again.onclick = dialog.oninput = update;
  clip.onclick = () => copy(value);
  use.onclick = () => {
    target.value = value;
    target.dispatchEvent(new Event("input"));
    dialog.close();
  };
  dialog.onclose = () => {
    value = "";
    dialog.remove();
  };
  update();
  dialog.showModal();
}
