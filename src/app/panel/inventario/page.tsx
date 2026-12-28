import { Suspense } from "react";
import { createClient } from "@/lib/supabase/server";
import { moveProduct } from "./actions";
import { states } from "./states";

const card = "rounded-xl border border-slate-200 bg-white p-5";
const label = (s: string) => states[s as keyof typeof states] ?? s;
const units = (product: string) => Number(product.match(/ x(\d+)$/)?.[1] ?? 1);

async function Content() {
  const db = await createClient();
  const [returns, moves] = await Promise.all([
    db.from("returns").select("id, reference, customer, product, inventory_status").order("return_date", { ascending: false }).limit(1000),
    db.from("inventory_movements").select("id, return_id, from_status, to_status, created_at").order("id", { ascending: false }).limit(20),
  ]);
  if (returns.error || moves.error) return <p role="alert">No se pudieron cargar los datos. Revisa que hayas ejecutado el SQL de inventario.</p>;
  const rows = returns.data;

  return (
    <>
      <div className="grid gap-4 sm:grid-cols-3 xl:grid-cols-5">
        {Object.entries(states).map(([key, name]) => (
          <div key={key} className={card}>
            <p className="text-sm text-slate-500">{name}</p>
            <p className="mt-2 text-2xl font-extrabold">{rows.filter((r) => r.inventory_status === key).reduce((t, r) => t + units(r.product), 0)}</p>
            <p className="text-xs text-slate-500">unidades</p>
          </div>
        ))}
      </div>
      <section className={card}>
        <h2 className="font-bold">Productos devueltos</h2>
        {rows.map((r) => (
          <form key={`${r.id}-${r.inventory_status}`} action={moveProduct} className="mt-3 flex flex-wrap items-center gap-3 border-t border-slate-200 pt-3 text-sm">
            <input type="hidden" name="id" value={r.id} />
            <div className="min-w-60 flex-1"><b>{r.product}</b><p className="text-slate-500">{r.customer} · {r.reference}</p></div>
            <select name="inventory_status" defaultValue={r.inventory_status} aria-label={`Estado de ${r.product}`} className="rounded-md border border-slate-300 bg-white px-3 py-2">
              {Object.entries(states).map(([v, t]) => <option key={v} value={v}>{t}</option>)}
            </select>
            <button className="rounded-md bg-blue-700 px-3 py-2 font-bold text-white">Guardar</button>
          </form>
        ))}
      </section>
      <section className={card}>
        <h2 className="font-bold">Últimos movimientos</h2>
        {moves.data.map((m) => {
          const r = rows.find((x) => x.id === m.return_id);
          return <p key={m.id} className="mt-2 text-sm">{new Date(m.created_at).toLocaleString("es-CO", { timeZone: "America/Bogota" })} · <b>{r?.customer}</b> ({r?.reference}): {label(m.from_status)} → {label(m.to_status)}</p>;
        })}
        {!moves.data.length && <p className="mt-2 text-sm text-slate-500">Aún no hay movimientos.</p>}
      </section>
    </>
  );
}

export default function Page() {
  return (
    <div className="mx-auto max-w-6xl space-y-5">
      <h1 className="text-xl font-extrabold">Inventario de devoluciones</h1>
      <Suspense fallback={<p>Cargando…</p>}><Content /></Suspense>
    </div>
  );
}
