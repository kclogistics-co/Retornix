import { Suspense } from "react";
import { createClient } from "@/lib/supabase/server";
import { applyToAll, saveCosts } from "./actions";

const pesos = new Intl.NumberFormat("es-CO", { style: "currency", currency: "COP", maximumFractionDigits: 0 });
const card = "rounded-xl border border-slate-200 bg-white p-5";
const fields = [["return_cost", "Flete"], ["product_cost", "Producto perdido"], ["ad_cost", "Publicidad"], ["admin_cost", "Administrativo"], ["recovered", "Recuperado"]] as const;

type Row = { id: string; reference: string; customer: string; product: string; return_cost: number; product_cost: number; admin_cost: number; ad_cost: number; recovered: number };
const cost = (r: Row) => Number(r.return_cost) + Number(r.product_cost) + Number(r.admin_cost) + Number(r.ad_cost);
const loss = (r: Row) => Math.max(cost(r) - Number(r.recovered), 0);

function Top({ title, rows, name }: { title: string; rows: Row[]; name: (r: Row) => string }) {
  const groups = new Map<string, { loss: number; cases: number }>();
  for (const r of rows) {
    const g = groups.get(name(r)) ?? { loss: 0, cases: 0 };
    groups.set(name(r), { loss: g.loss + loss(r), cases: g.cases + 1 });
  }
  const list = [...groups].sort((a, b) => b[1].loss - a[1].loss || b[1].cases - a[1].cases).slice(0, 8);
  const max = Math.max(1, ...list.map(([, g]) => g.loss));
  return (
    <section className={card}>
      <h2 className="font-bold">{title}</h2>
      {list.map(([key, g]) => (
        <div key={key} className="mt-3 text-sm">
          <div className="flex justify-between gap-3"><span>{key} <span className="text-slate-500">({g.cases})</span></span><b>{pesos.format(g.loss)}</b></div>
          <div className="mt-1 h-2 rounded bg-slate-100"><div className="h-2 rounded bg-blue-700" style={{ width: `${(g.loss / max) * 100}%` }} /></div>
        </div>
      ))}
    </section>
  );
}

async function Content() {
  const db = await createClient();
  const { data, error } = await db.from("returns").select("id, reference, customer, product, return_cost, product_cost, admin_cost, ad_cost, recovered").order("return_date", { ascending: false }).limit(1000);
  if (error) return <p role="alert">No se pudieron cargar los datos. Revisa que hayas ejecutado el SQL de rentabilidad.</p>;
  const rows = data as Row[];
  const total = (f: (r: Row) => number) => pesos.format(rows.reduce((t, r) => t + f(r), 0));
  const missing = rows.filter((r) => !Number(r.return_cost)).length;

  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[["Pérdida neta", total(loss)], ["Costos totales", total(cost)], ["Fletes", total((r) => Number(r.return_cost))], ["Recuperado", total((r) => Number(r.recovered))]].map(([k, v]) => (
          <div key={k} className={card}><p className="text-sm text-slate-500">{k}</p><p className="mt-2 text-2xl font-extrabold">{v}</p></div>
        ))}
      </div>
      {missing > 0 && <p className="rounded-lg border border-amber-300 p-3 text-sm font-semibold text-amber-600">Faltan fletes en {missing} casos, así que la pérdida está incompleta.</p>}
      <div className="grid gap-4 lg:grid-cols-2">
        <Top title="Pérdida por producto" rows={rows} name={(r) => r.product.replace(/ x\d+$/, "")} />
        <Top title="Pérdida por cliente" rows={rows} name={(r) => r.customer} />
      </div>
      <form action={applyToAll} className={`${card} flex flex-wrap items-end gap-3 text-sm font-semibold`}>
        <h2 className="w-full text-base font-bold">Aplicar a todos los casos</h2>
        <label>Publicidad por pedido<input name="ad_cost" type="number" min={0} required className="mt-1 block w-40 rounded-md border border-slate-300 px-2 py-1.5" /></label>
        <label>Administrativo por pedido<input name="admin_cost" type="number" min={0} required className="mt-1 block w-40 rounded-md border border-slate-300 px-2 py-1.5" /></label>
        <button className="rounded-md bg-blue-700 px-3 py-2 font-bold text-white">Aplicar a todos</button>
      </form>
      <section className={card}>
        <h2 className="font-bold">Costos por caso</h2>
        {rows.map((r) => (
          <form key={`${r.id}-${cost(r)}-${r.recovered}`} action={saveCosts} className="mt-3 flex flex-wrap items-end gap-3 border-t border-slate-200 pt-3 text-sm">
            <input type="hidden" name="id" value={r.id} />
            <div className="min-w-48 flex-1"><b>{r.customer}</b><p className="text-slate-500">{r.reference}</p></div>
            {fields.map(([k, t]) => (
              <label key={k} className="text-xs font-semibold">{t}
                <input name={k} type="number" min={0} step="any" required defaultValue={Number(r[k])} className="mt-1 block w-28 rounded-md border border-slate-300 px-2 py-1.5 text-sm" />
              </label>
            ))}
            <button className="rounded-md bg-blue-700 px-3 py-2 font-bold text-white">Guardar</button>
          </form>
        ))}
      </section>
    </>
  );
}

export default function Page() {
  return (
    <div className="mx-auto max-w-6xl space-y-5">
      <h1 className="text-xl font-extrabold">Rentabilidad</h1>
      <Suspense fallback={<p>Cargando…</p>}><Content /></Suspense>
    </div>
  );
}
