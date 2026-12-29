"use client";

export function ThemeItem({ className }: { className: string }) {
  const toggle = () =>
    window.dispatchEvent(new CustomEvent("retornix-tema", { detail: document.documentElement.dataset.theme !== "dark" }));
  return <button type="button" onClick={toggle} className={className}>Cambiar modo claro u oscuro</button>;
}