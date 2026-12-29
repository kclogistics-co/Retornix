"use client";
import { useEffect, useState } from "react";


const d = 'html[data-theme="dark"]';
const css = `
${d}{color-scheme:dark}
${d} body,${d} main,${d} div.min-h-screen{background:#0a1122;color:#e5ecfa}
${d} header,${d} header *{color:#e5ecfa;border-color:#263453}
${d} header,${d} main .bg-white,${d} main dialog{background-color:#121b31;color:#e5ecfa}
${d} header button{background:#121b31}
${d} main .bg-slate-50,${d} main .bg-soft,${d} main .bg-slate-100{background-color:#1a2542}
${d} main .border,${d} main .border-t,${d} main .divide-y>*{border-color:#263453}
${d} main [class*="text-slate-"]{color:#9fadc8}
${d} main .text-navy,${d} main [class*="text-[#0"]{color:#e5ecfa}
${d} main input,${d} main select,${d} main textarea{background:#0f172c;color:#e5ecfa;border-color:#33436b}
${d} main tbody tr:hover{background:#1a2542}
${d} header details div{background:#121b31}
${d} header details div a:hover{background:#1a2542}
`;

export function ThemeToggle() {
  const [dark, setDark] = useState<boolean | null>(null);

  useEffect(() => {
    try { setDark(localStorage.getItem("retornix-tema") === "dark"); } catch { setDark(false); }
    const change = (e: Event) => setDark((e as CustomEvent<boolean>).detail);
    window.addEventListener("retornix-tema", change);
    return () => { window.removeEventListener("retornix-tema", change); delete document.documentElement.dataset.theme; };
  }, []);

  useEffect(() => {
    if (dark === null) return;
    document.documentElement.dataset.theme = dark ? "dark" : "light";
    try { localStorage.setItem("retornix-tema", dark ? "dark" : "light"); } catch {}
  }, [dark]);

  return (
    <>
      <style>{css}</style>
      
    </>
  );
}
