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
    navigator.serviceWorker.register("/sw.js").catch(() => {
      // Offline caching is optional; never break the page over it.
    });
  }, []);

  return null;
}
