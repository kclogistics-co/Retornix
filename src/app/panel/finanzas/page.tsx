import Form from "next/form";
import { Suspense } from "react";
import { createClient } from "@/lib/supabase/server";
import Real from "./Real";

type Search = Promise<{ desde?: string; hasta?: string }>;
type Order = { status: string; total: number; shipping_cost: number | null; supplier_cost: number | null; guide: string | null; created_at: string };
const money = new Intl.NumberFormat("es-CO", { style: "currency", currency: "COP", maximumFractionDigits: 0 });
const day = (d: Date) => new Intl.DateTimeFormat("en-CA", { timeZone: "America/Bogota" }).format(d);
const card = "rounded-xl border border-slate-200 bg-white p-4";
const control = "rounded-md border border-slate-300 bg-white px-3 py-2 text-sm";
const profit = (o: Order) => (o.supplier_cost === null ? 0 : Number(o.total) - Number(o.supplier_cost) - Number(o.shipping_cost ?? 0));
const sum = (list: Order[], f: (o: Order) => number) => list.reduce((t, o) => t + f(o), 0);

async function Content({ searchParams }: { searchParams: Search }) {
  const params = await searchParams;
  const today = day(new Date());
  const valid = (s?: string) => (s && /^\d{4}-\d{2}-\d{2}$/.test(s) ? s : undefined);
  const desde = valid(params.desde) ?? `${today.slice(0, 8)}01`;
  const hasta = valid(params.hasta) ?? today;
  const db = await createClient();
  const orders: Order[] = [];
  for (let from = 0; ; from += 1000) {
    const { data, error } = await db.from("orders").select("status, total, shipping_cost, supplier_cost, guide, created_at")
      .gte("created_at", `${desde}T00:00:00-05:00`).lte("created_at", `${hasta}T23:59:59-05:00`).neq("status", "cancelado").order("id").range(from, from + 999);
    if (error) return <p role="alert">No se pudo cargar. Revisa el SQL de finanzas.</p>;
    orders.push(...(data as Order[]));
    if (data.length < 1000) break;
  }
  const delivered = orders.filter((o) => o.status === "entregado");
  const returned = orders.filter((o) => o.status === "devuelto");
  const open = orders.filter((o) => !["entregado", "devuelto"].includes(o.status));
  const real = sum(delivered, profit);
  const lost = sum(returned, (o) => Number(o.shipping_cost ?? 0));
  const closed = delivered.length + returned.length;
  const unknown = orders.filter((o) => o.supplier_cost === null).length;
  const cards = [
    ["Total vendido", money.format(sum(orders, (o) => Number(o.total))), "text-slate-900"],
    ["Cobrado en entregados", money.format(sum(delivered, (o) => Number(o.total))), "text-slate-900"],
    ["Utilidad de entregados", money.format(real), "text-emerald-600"],
    ["P\u00e9rdida en fletes devueltos", money.format(lost), "text-red-600"],
    ["Utilidad neta", money.format(real - lost), real >= lost ? "text-emerald-600" : "text-red-600"],
    ["Utilidad estimada en proceso", money.format(sum(open, profit)), "text-blue-600"],
    ["Pedidos / entregados / devueltos", `${orders.length} / ${delivered.length} / ${returned.length}`, "text-slate-900"],
    ["Efectividad de entrega", closed ? `${((delivered.length / closed) * 100).toFixed(1)} %` : "Sin datos", "text-slate-900"],
    ["Gu\u00edas generadas", String(orders.filter((o) => o.guide).length), "text-slate-900"],
    ["Pedidos sin gu\u00eda", String(orders.filter((o) => !o.guide).length), "text-amber-600"],
  ];
  const days = [...new Set(orders.map((o) => day(new Date(o.created_at))))].sort().map((d) => {
    const list = orders.filter((o) => day(new Date(o.created_at)) === d);
    return {
      d, count: list.length,
      done: list.filter((o) => o.status === "entregado").length,
      sold: sum(list, (o) => Number(o.total)),
      net: sum(list, (o) => (o.status === "entregado" ? profit(o) : o.status === "devuelto" ? -Number(o.shipping_cost ?? 0) : 0)),
    };
  });
  const top = Math.max(1, ...days.map((x) => x.count));

  return (
    <div className="space-y-5">
      <Form action="/panel/finanzas" scroll={false} className="flex flex-wrap items-end gap-3 text-sm">
        <label>Desde<input type="date" name="desde" defaultValue={desde} className={`block ${control}`} /></label>
        <label>Hasta<input type="date" name="hasta" defaultValue={hasta} className={`block ${control}`} /></label>
        <button className="rounded-md bg-brand px-4 py-2 font-bold text-white">Aplicar</button>
      </Form>
      {unknown > 0 && <p role="status" className="text-sm font-bold text-amber-600">{unknown} pedidos sin costo de proveedor no entran en la utilidad. Vuelve a subir el archivo de Dropi.</p>}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
        {cards.map(([title, value, color]) => (
          <div key={title} className={card}>
            <p className="text-xs text-slate-500">{title}</p>
            <p className={`mt-1 text-xl font-bold ${color}`}>{value}</p>
          </div>
        ))}
      </div>
      <section className={card}>
        <h2 className="font-bold">Rendimiento diario</h2>
        <p className="text-xs text-slate-500">Azul: pedidos. Verde: entregados. Los datos se agrupan por fecha del pedido.</p>
        <div className="mt-4 flex h-44 items-end gap-2 overflow-x-auto">
          {days.map((x) => (
            <div key={x.d} className="flex h-full min-w-10 flex-1 flex-col items-center justify-end">
              <span className="text-xs font-bold">{x.count}</span>
              <div className="flex h-32 items-end gap-0.5">
                <div className="w-3 rounded-t bg-blue-600" style={{ height: `${(x.count / top) * 100}%` }} />
                <div className="w-3 rounded-t bg-emerald-500" style={{ height: `${(x.done / top) * 100}%` }} />
              </div>
              <span className="text-xs text-slate-500">{x.d.slice(8)}/{x.d.slice(5, 7)}</span>
            </div>
          ))}
        </div>
      </section>
      <section className={`${card} overflow-x-auto`}>
        <table className="w-full whitespace-nowrap text-left text-sm">
          <thead className="text-xs uppercase text-slate-500">
            <tr>{["Fecha", "Pedidos", "Entregados", "Vendido", "Utilidad neta"].map((h) => <th key={h} className="p-2">{h}</th>)}</tr>
          </thead>
          <tbody>
            {[...days].reverse().map((x) => (
              <tr key={x.d} className="border-t border-slate-200">
                <td className="p-2">{x.d.split("-").reverse().join("/")}</td>
                <td className="p-2">{x.count}</td>
                <td className="p-2">{x.done}</td>
                <td className="p-2">{money.format(x.sold)}</td>
                <td className={`p-2 font-bold ${x.net < 0 ? "text-red-600" : "text-emerald-600"}`}>{money.format(x.net)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}

export default function Page({ searchParams }: { searchParams: Search }) {
  return (
    <div className="mx-auto max-w-6xl space-y-5">
      <h1 className="text-2xl font-bold">Finanzas</h1>
      <Suspense fallback={<p>Cargando...</p>}>
        <Real searchParams={searchParams} />
      </Suspense>
      <Suspense fallback={<p>Cargando...</p>}>
        <Content searchParams={searchParams} />
      </Suspense>
    </div>
  );
}