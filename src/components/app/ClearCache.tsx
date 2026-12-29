"use client";

export function ClearCache({ className }: { className: string }) {
  async function clear() {
    try {
      if ("caches" in window) await Promise.all((await caches.keys()).map((key) => caches.delete(key)));
      if ("serviceWorker" in navigator) await Promise.all((await navigator.serviceWorker.getRegistrations()).map((r) => r.unregister()));
    } finally {
      window.location.reload();
    }
  }
  return <button type="button" onClick={clear} className={className}>Forzar limpieza de cach&eacute;</button>;
}