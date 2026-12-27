"use client";
import { useState } from "react";

const views = {
  Devoluciones: { head: ["Caso", "Motivo", "Estado"], rows: [["DEV-001", "Producto defectuoso", "En revisión"], ["DEV-002", "Dirección incorrecta", "Recibida"], ["DEV-003", "Cambio de talla", "Resuelta"]] },
  "Pérdidas por producto": { head: ["Producto", "Casos", "Pérdida"], rows: [["Producto A", "9", "$ 720.000"], ["Producto B", "6", "$ 410.000"], ["Producto C", "3", "$ 180.000"]] },
  Transportadoras: { head: ["Transportadora", "Envíos", "Entrega exitosa"], rows: [["Transportadora A", "120", "91 %"], ["Transportadora B", "80", "84 %"], ["Transportadora C", "45", "78 %"]] },
};
type View = keyof typeof views;

export default function Platform() {
  const [view, setView] = useState<View>("Devoluciones");
  const { head, rows } = views[view];
  return (
    <section id="plataforma" className="bg-navy py-24 text-white">
      <div className="mx-auto max-w-5xl px-5">
        <h2 className="max-w-3xl text-3xl font-extrabold tracking-tight sm:text-4xl">Entiende dónde se pierde el dinero. Descubre dónde puedes recuperarlo.</h2>
        <p className="mt-4 text-white/60">Vista conceptual del software con datos ilustrativos.</p>
        <div className="mt-10 flex flex-wrap gap-2">
          {(Object.keys(views) as View[]).map((v) => (
            <button key={v} onClick={() => setView(v)} aria-pressed={v === view} className={`rounded-lg px-4 py-2.5 text-sm font-bold transition ${v === view ? "bg-brand" : "bg-white/10 hover:bg-white/20"}`}>{v}</button>
          ))}
        </div>
        <div className="mt-4 overflow-x-auto rounded-2xl bg-white p-4 text-navy shadow-2xl">
          <table className="w-full min-w-[420px] text-left text-sm">
            <thead className="text-muted"><tr>{head.map((h) => <th key={h} className="p-3 font-semibold">{h}</th>)}</tr></thead>
            <tbody>{rows.map((r) => <tr key={r[0]} className="border-t border-navy/10">{r.map((c, i) => <td key={i} className="p-3 font-semibold">{c}</td>)}</tr>)}</tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
