// @module: echocairn.core.pwaRegister
// @purpose: Registers the offline service worker when supported by the browser context.
// @depends-on: none
// @exports: registerServiceWorker

export function registerServiceWorker(): void {
  if (!("serviceWorker" in navigator)) {
    return;
  }
  window.addEventListener("load", () => {
    void navigator.serviceWorker.register("./sw.js").catch(() => undefined);
  });
}
