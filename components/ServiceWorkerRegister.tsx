"use client";

import { useEffect } from "react";

/**
 * Registers the offline service worker (public/sw.js) in production only.
 * Offline support is a progressive enhancement: if registration fails the
 * page still works exactly as before.
 */
export default function ServiceWorkerRegister() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production") return;
    if (!("serviceWorker" in navigator)) return;
    navigator.serviceWorker
      .register("/sw.js")
      .then((registration) => {
        // The entry page loads before the worker controls it, so ask the
        // worker to save it for offline reading once it is ready.
        navigator.serviceWorker.ready.then(() => {
          const worker =
            navigator.serviceWorker.controller || registration.active;
          worker?.postMessage({
            type: "cache-page",
            url: window.location.href,
          });
        });
      })
      .catch(() => {
        // Offline caching is optional; never break the page over it.
      });
  }, []);

  return null;
}
