/** pVault's tabs, each at /vault/<name>. */
const tabs = ["passwords", "authenticator", "sms"];
export const vaultTab = (name: unknown): name is string => typeof name === "string" && tabs.includes(name);
