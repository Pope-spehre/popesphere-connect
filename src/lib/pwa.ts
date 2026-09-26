const APP_SW_PATH = "/sw.js";

async function clearAppWorker() {
  if (!("serviceWorker" in navigator)) return;
  const registrations = await navigator.serviceWorker.getRegistrations();
  await Promise.all(registrations.filter((item) => item.active?.scriptURL.endsWith(APP_SW_PATH)).map((item) => item.unregister()));
}

export async function registerPopeSphereWorker() {
  if (!("serviceWorker" in navigator)) return;
  const host = window.location.hostname;
  const isPreview =
    window.self !== window.top ||
    host.startsWith("id-preview--") ||
    host.startsWith("preview--") ||
    host === "lovableproject.com" ||
    host.endsWith(".lovableproject.com") ||
    host === "lovableproject-dev.com" ||
    host.endsWith(".lovableproject-dev.com") ||
    host === "beta.lovable.dev" ||
    host.endsWith(".beta.lovable.dev");
  if (!import.meta.env.PROD || isPreview || new URLSearchParams(window.location.search).get("sw") === "off") {
    await clearAppWorker();
    return;
  }
  await navigator.serviceWorker.register(APP_SW_PATH);
}
