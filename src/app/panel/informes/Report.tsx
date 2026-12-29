"use client";
import { useState } from "react";
import { Download, Printer } from "lucide-react";

type Row = Record<string, string | number | null | undefined>;
const money = (n: number) => new Intl.NumberFormat("es-CO", { style: "currency", currency: "COP", maximumFractionDigits: 0 }).format(n);
const num = (v: Row[string]) => Number(v ?? 0);
const cost = (r: Row) => num(r.return_cost) + num(r.product_cost) + num(r.admin_cost) + num(r.ad_cost);
const columns: [string, (r: Row) => string | number][] = [
  ["Fecha", (r) => String(r.return_date)], ["Guía", (r) => String(r.reference)], ["Cliente", (r) => String(r.customer)],
  ["Celular", (r) => String(r.phone)], ["Ciudad", (r) => String(r.city)], ["Producto", (r) => String(r.product)],
  ["Transportadora", (r) => String(r.carrier ?? "")], ["Motivo", (r) => String(r.reason)], ["Estado", (r) => String(r.status)],
  ["Valor", (r) => num(r.value)], ["Costos", cost], ["Recuperado", (r) => num(r.recovered)],
];
const groups = { "Por producto": "product", "Por transportadora": "carrier", "Por motivo": "reason", "Por ciudad": "city" };
const safe = (v: string | number) => `"${String(v).replace(/^[=+\-@]/, "'$&").replace(/"/g, '""')}"`;
const printCss = `@media print{aside,nav,header,button,.no-print{display:none!important}body,main,div{overflow:visible!important;height:auto!important;margin-left:0!important}table{font-size:9px}}`;

export function Report({ rows }: { rows: Row[] }) {
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [group, setGroup] = useState<keyof typeof groups>("Por producto");
  const list = rows.filter((r) => (!from || String(r.return_date) >= from) && (!to || String(r.return_date) <= to));
  const sum = (f: (r: Row) => number, l = list) => l.reduce((t, r) => t + f(r), 0);
  const keys = [...new Set(list.map((r) => String(r[groups[group]] || "Sin dato")))];

  function download() {
    const csv = [columns.map(([t]) => safe(t)), ...list.map((r) => columns.map(([, f]) => safe(f(r))))].map((l) => l.join(";")).join("\r\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob(["\ufeff" + csv], { type: "text/csv;charset=utf-8" }));
    a.download = "retornix-informe.csv";
    a.click();
    URL.revokeObjectURL(a.href);
  }

  return (
    <>
      <style>{printCss}</style>
      <div className="no-print flex flex-wrap items-end gap-3 text-sm font-semibold">
        <label>Desde<input type="date" value={from} onChange={(e) => setFrom(e.target.value)} className="mt-1 block rounded-md border border-slate-300 bg-white px-3 py-2" /></label>
        <label>Hasta<input type="date" value={to} onChange={(e) => setTo(e.target.value)} className="mt-1 block rounded-md border border-slate-300 bg-white px-3 py-2" /></label>
        <button onClick={download} disabled={!list.length} className="flex items-center gap-2 rounded-lg bg-blue-700 px-4 py-2.5 text-white disabled:opacity-50"><Download size={16} /> Excel (CSV)</button>
        <button onClick={() => window.print()} className="flex items-center gap-2 rounded-lg border border-slate-300 px-4 py-2.5"><Printer size={16} /> PDF</button>
      </div>
      <p className="text-sm">Periodo: {from || "inicio"} a {to || "hoy"} · {list.length} devoluciones · Valor {money(sum((r) => num(r.value)))} · Costos {money(sum(cost))} · Recuperado {money(sum((r) => num(r.recovered)))}</p>

      <section className="overflow-x-auto rounded-xl border border-slate-200 bg-white p-5">
        <div className="no-print mb-3 flex flex-wrap gap-2">
          {(Object.keys(groups) as (keyof typeof groups)[]).map((g) => <button key={g} onClick={() => setGroup(g)} className={`rounded-md px-3 py-1.5 text-sm font-bold ${g === group ? "bg-blue-700 text-white" : "border border-slate-300"}`}>{g}</button>)}
        </div>
        <h2 className="font-bold">{group}</h2>
        <table className="mt-2 w-full text-left text-sm">
          <thead className="text-slate-500"><tr>{["Nombre", "Casos", "Valor", "Costos", "Recuperado"].map((h) => <th key={h} className="p-2">{h}</th>)}</tr></thead>
          <tbody>
            {keys.map((k) => {
              const g = list.filter((r) => String(r[groups[group]] || "Sin dato") === k);
              return <tr key={k} className="border-t border-slate-200"><td className="p-2">{k}</td><td className="p-2">{g.length}</td><td className="p-2">{money(sum((r) => num(r.value), g))}</td><td className="p-2">{money(sum(cost, g))}</td><td className="p-2">{money(sum((r) => num(r.recovered), g))}</td></tr>;
            })}
          </tbody>
        </table>
      </section>

      <section className="overflow-x-auto rounded-xl border border-slate-200 bg-white p-5">
        <h2 className="font-bold">Detalle</h2>
        <table className="mt-2 w-full text-left text-xs">
          <thead className="text-slate-500"><tr>{columns.map(([t]) => <th key={t} className="p-1.5">{t}</th>)}</tr></thead>
          <tbody>{list.map((r) => <tr key={String(r.id)} className="border-t border-slate-200">{columns.map(([t, f]) => <td key={t} className="p-1.5">{f(r)}</td>)}</tr>)}</tbody>
        </table>
      </section>
    </>
  );
}
