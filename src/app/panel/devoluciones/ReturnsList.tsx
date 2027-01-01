"use client";
import { useEffect, useRef, useState } from "react";
import { Search, X } from "lucide-react";
import { PageSize } from "../../../components/app/PageSize";
import { updateStatus } from "./actions";
import { statuses } from "./statuses";
import { reasons } from "./reasons";
import { deleteReturn, editReturn } from "./manage";

type Row = {
  id: string; reference: string; return_date: string; customer: string; phone: string; city: string;
  product: string; reason: string; notes: string | null; value: number; return_cost: number | null;
  recovered: number; status: string; evidenceUrl?: string;
  return_history: { id: number; status: string; created_at: string }[];
};

const money = (n: number) => new Intl.NumberFormat("es-CO", { style: "currency", currency: "COP", maximumFractionDigits: 0 }).format(n);
const day = (d: string) => d.split("-").reverse().join("/");
const clean = (s: string) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
const label = (s: string) => statuses[s as keyof typeof statuses] ?? s;
const tone: Record<string, string> = {
  solicitada: "bg-amber-100 text-amber-800", en_transito: "bg-violet-100 text-violet-800",
  recibida: "bg-blue-100 text-blue-800", cerrada: "bg-emerald-500 text-white", rechazada: "bg-rose-100 text-rose-800",
};
const Badge = ({ s }: { s: string }) => <span className={`whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-bold uppercase ${tone[s] ?? "bg-slate-100"}`}>{label(s)}</span>;
const field = "mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-normal";

export function ReturnsList({ rows }: { rows: Row[] }) {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("");
  const [openId, setOpenId] = useState<string | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const [editing, setEditing] = useState(false);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const current = rows.find((r) => r.id === openId);
  const [size, setSize] = useState(100);
  const q = clean(query.trim());
  const list = rows.filter((r) => (!status || r.status === status) && clean(`${r.customer} ${r.reference} ${r.phone}`).includes(q));

  useEffect(() => { if (openId) dialog.current?.showModal(); }, [openId]);

  return (
    <>
      <div className="flex flex-wrap gap-3">
        <label className="relative min-w-64 flex-1">
          <Search size={17} className="absolute left-3 top-3 text-slate-400" />
          <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Buscar por nombre, guía o celular" aria-label="Buscar devoluciones" className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pl-10 pr-3 text-sm" />
        </label>
        <select value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Filtrar por estado" className="rounded-lg border border-slate-300 bg-white px-3 text-sm">
          <option value="">Todos los estados</option>
          {Object.entries(statuses).map(([v, t]) => <option key={v} value={v}>{t}</option>)}
        </select>
      </div>

      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase text-slate-500">
            <tr>{["Guía", "Cliente", "Producto", "Valor", "Costo envío", "Estado"].map((h) => <th key={h} className="px-4 py-3">{h}</th>)}</tr>
          </thead>
          <tbody>
            {list.slice(0, size).map((r) => (
              <tr key={r.id} tabIndex={0} onClick={() => setOpenId(r.id)} onKeyDown={(e) => e.key === "Enter" && setOpenId(r.id)} className="cursor-pointer border-t border-slate-100 hover:bg-blue-50">
                <td className="whitespace-nowrap px-4 py-3 font-bold">{r.reference}<span className="block text-xs font-normal text-slate-500">{day(r.return_date)}</span></td>
                <td className="px-4 py-3 font-semibold">{r.customer}<span className="block text-xs font-normal text-slate-500">{r.phone} · {r.city}</span></td>
                <td className="max-w-56 truncate px-4 py-3">{r.product}</td>
                <td className="whitespace-nowrap px-4 py-3">{money(r.value)}</td>
                <td className="whitespace-nowrap px-4 py-3">{money(r.return_cost ?? 0)}</td>
                <td className="px-4 py-3"><Badge s={r.status} /></td>
              </tr>
            ))}
          </tbody>
        </table>
        {!list.length && <p className="p-6 text-center text-sm text-slate-500">No se encontraron devoluciones.</p>}
      </div>

      <PageSize value={size} onChange={setSize} />

      {current && (
        <dialog ref={dialog} onClose={() => { setOpenId(null); setEditing(false); setMessage(""); }} className="m-auto max-h-[92vh] w-[min(38rem,95vw)] rounded-xl p-0 backdrop:bg-black/60">
          <div className="flex items-start justify-between gap-3 bg-[#0B1B33] px-6 py-4 text-white">
            <div><h2 className="text-lg font-bold">{current.customer}</h2><p className="text-sm text-slate-300">Guía {current.reference} · {day(current.return_date)}</p></div>
            <button onClick={() => dialog.current?.close()} aria-label="Cerrar"><X /></button>
          </div>
          <div className="space-y-5 p-6 text-sm">
            <div className="flex gap-2">
              <button onClick={() => { setEditing(!editing); setMessage(""); }} className="rounded-lg border border-slate-300 px-4 py-2 font-bold">{editing ? "Cancelar edición" : "Editar"}</button>
              <button disabled={busy} onClick={async () => {
                if (!confirm(`¿Eliminar la devolución de ${current.customer}? No se puede deshacer.`)) return;
                setBusy(true);
                const problem = await deleteReturn(current.id);
                setBusy(false);
                if (problem) setMessage(problem); else dialog.current?.close();
              }} className="rounded-lg border border-rose-300 px-4 py-2 font-bold text-rose-700 disabled:opacity-50">Eliminar</button>
            </div>
            {message && <p role="alert" className="rounded-lg bg-rose-50 p-3 text-rose-800">{message}</p>}
            {editing && (
              <form onSubmit={async (e) => {
                e.preventDefault();
                const data = new FormData(e.currentTarget);
                setBusy(true);
                const problem = await editReturn(data);
                setBusy(false);
                setMessage(problem);
                if (!problem) setEditing(false);
              }} className="grid gap-3 font-bold sm:grid-cols-2">
                <input type="hidden" name="id" value={current.id} />
                {([["reference", "Número de guía", "text"], ["return_date", "Fecha", "date"], ["customer", "Cliente", "text"], ["phone", "Celular", "tel"], ["city", "Ciudad", "text"], ["product", "Producto", "text"], ["value", "Valor del pedido", "number"], ["return_cost", "Costo del envío", "number"]] as const).map(([k, t, type]) => (
                  <label key={k}>{t}<input name={k} type={type} min={type === "number" ? 0 : undefined} step={type === "number" ? "any" : undefined} required defaultValue={current[k] ?? 0} className={field} /></label>
                ))}
                <label className="sm:col-span-2">Motivo<select name="reason" defaultValue={current.reason} className={field}>{[...new Set([current.reason, ...reasons])].map((r) => <option key={r}>{r}</option>)}</select></label>
                <label className="sm:col-span-2">Observaciones<textarea name="notes" rows={3} maxLength={1000} defaultValue={current.notes ?? ""} className={field} /></label>
                <button disabled={busy} className="rounded-lg bg-blue-700 py-2.5 text-white disabled:opacity-50 sm:col-span-2">{busy ? "Guardando…" : "Guardar cambios"}</button>
              </form>
            )}
            <dl className="grid grid-cols-2 gap-4">
              {[["Celular", current.phone], ["Ciudad", current.city], ["Producto", current.product], ["Motivo", current.reason], ["Valor del pedido", money(current.value)], ["Costo del envío", money(current.return_cost ?? 0)]].map(([k, v]) => (
                <div key={k}><dt className="text-xs text-slate-500">{k}</dt><dd className="font-semibold">{v}</dd></div>
              ))}
            </dl>
            {current.notes && <p className="rounded-lg bg-slate-50 p-3">{current.notes}</p>}
            {current.evidenceUrl && <a href={current.evidenceUrl} target="_blank" rel="noreferrer" className="font-bold text-blue-700 underline">Ver evidencia</a>}
            <form key={`${current.id}-${current.status}-${current.recovered}`} action={updateStatus} className="grid gap-3 border-t border-slate-200 pt-4 font-bold sm:grid-cols-[1fr_1fr_auto] sm:items-end">
              <input type="hidden" name="id" value={current.id} />
              <label>Estado<select name="status" defaultValue={current.status} className={field}>{Object.entries(statuses).map(([v, t]) => <option key={v} value={v}>{t}</option>)}</select></label>
              <label>Valor recuperado<input name="recovered" type="number" min={0} step="any" required defaultValue={current.recovered} className={field} /></label>
              <button className="rounded-lg bg-blue-700 px-4 py-2.5 text-white">Guardar</button>
            </form>
            <div>
              <h3 className="font-bold">Historial</h3>
              {[...current.return_history].sort((a, b) => a.id - b.id).map((h) => (
                <p key={h.id} className="mt-1 text-slate-600">{new Date(h.created_at).toLocaleString("es-CO", { timeZone: "America/Bogota" })}: {label(h.status)}</p>
              ))}
            </div>
          </div>
        </dialog>
      )}
    </>
  );
}
