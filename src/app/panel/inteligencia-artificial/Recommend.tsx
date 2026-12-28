"use client";
import { useState, useTransition } from "react";
import { recommend } from "./actions";

export function Recommend({ ready }: { ready: boolean }) {
  const [text, setText] = useState("");
  const [pending, start] = useTransition();
  return (
    <section className="rounded-xl border border-slate-200 bg-white p-5">
      <h2 className="font-bold">Recomendaciones con IA</h2>
      {ready ? (
        <button disabled={pending} onClick={() => start(async () => setText(await recommend()))} className="mt-3 rounded-lg bg-blue-700 px-4 py-2 text-sm font-bold text-white disabled:opacity-50">{pending ? "Analizando…" : "Generar recomendaciones"}</button>
      ) : <p className="mt-2 text-sm text-slate-500">Pendiente de configuración: aún no hay un proveedor de IA conectado.</p>}
      {text && <p aria-live="polite" className="mt-4 whitespace-pre-wrap text-sm leading-7">{text}</p>}
    </section>
  );
}
