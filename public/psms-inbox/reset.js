// The emailed link's page: the last step before a vault whose recovery key is lost is deleted.
import { forget, forgetPassword } from "./device-key.js";
const $ = (id) => document.getElementById(id);
const token = location.hash.slice(1);
history.replaceState(null, "", location.pathname);
if (!/^[0-9a-f]{64}$/.test(token)) {
  $("error").textContent = "This link is incomplete. Open it from the email again.";
  $("word").disabled = true;
}
const ready = () => $("word").value.trim().toUpperCase() === "DELETE";
$("word").oninput = () => { $("destroy").disabled = !ready(); };
$("doom").onsubmit = async (event) => {
  event.preventDefault();
  if (!ready() || $("destroy").disabled) return;
  $("destroy").disabled = $("word").disabled = true;
  $("destroy").textContent = "Deleting…";
  $("error").textContent = "";
  try {
    const res = await fetch("/login/api/vault-reset-confirm", {
      method: "POST",
      credentials: "same-origin",
      redirect: "error",
      cache: "no-store",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ token }),
    });
    const result = await res.json().catch(() => ({}));
    if (!res.ok) throw Error(result.error || "Could not finish. Open the link again to retry.");
    // This browser may still hold the old key and skip the setup steps.
    await forget(result.subject).catch(() => {});
    await forgetPassword(result.subject).catch(() => {});
    try {
      for (const name of ["pv-setup-v1:", "psms-kit-due:"]) localStorage.removeItem(name + result.subject);
    } catch { /* Storage can be off. */ }
    for (const id of ["list", "typed", "destroy"]) $(id).remove();
    $("title").textContent = "Your vault is gone";
    $("help").textContent = "Everything was deleted. Your Papamo account is still here.";
    $("keep").textContent = "Start over";
    $("title").focus();
  } catch (error) {
    $("error").textContent = error.message || "Check your connection and try again.";
    $("destroy").textContent = "Delete everything";
    $("destroy").disabled = $("word").disabled = false;
  }
};
