import { Suspense } from "react";
import { createClient } from "@/lib/supabase/server";
import { deleteProduct } from "./actions";
import { Chart } from "./Chart"; import { ProductEdit } from "./ProductEdit";
import { ProductForm } from "./ProductForm";

type Order = { number: string; status: string; shipping_cost: number | null; created_at: string };
type Line = { order_number: string; name: string; quantity: number };
const money = new Intl.NumberFormat("es-CO", { style: "currency", currency: "COP", maximumFractionDigits: 0 });
const day = (d: Date) => new Intl.DateTimeFormat("en-CA", { timeZone: "America/Bogota" }).format(d);

async function Content() {
  const db = await createClient();
  const now = Date.now();
  const dates = Array.from({ length: 30 }, (_, i) => day(new Date(now - (29 - i) * 86400000)));
  const labels = dates.map((d) => `${d.slice(8)}/${d.slice(5, 7)}`);
  const products = await db.from("products").select("id, name, sku, category, stock, image").order("created_at", { ascending: false }).limit(200);
  if (products.error) return <p role="alert">No se pudo cargar. Revisa el SQL de productos.</p>;
  const orders: Order[] = [];
  for (let from = 0; ; from += 1000) {
    const { data, error } = await db.from("orders").select("number, status, shipping_cost, created_at").gte("created_at", `${dates[0]}T00:00:00-05:00`).neq("status", "cancelado").order("id").range(from, from + 999);
    if (error) return <p role="alert">No se pudieron cargar los pedidos.</p>;
    orders.push(...data);
    if (data.length < 1000) break;
  }
  const lines: Line[] = [];
  for (let from = 0; ; from += 1000) {
    const { data, error } = await db.from("order_items").select("order_number, name, quantity").order("id").range(from, from + 999);
    if (error) return <p role="alert">No se pudo cargar el detalle. Revisa el SQL.</p>;
    lines.push(...data);
    if (data.length < 1000) break;
  }
  const byNumber = new Map(orders.map((o) => [o.number, o]));
  const units = new Map<string, number>();
  for (const l of lines) units.set(l.order_number, (units.get(l.order_number) ?? 0) + l.quantity);
  if (!products.data.length) return <p className="text-sm text-slate-500">A&uacute;n no hay productos.</p>;

  return (
    <div className="grid grid-cols-[repeat(auto-fill,215px)] items-start justify-center gap-3 sm:justify-start">
      {products.data.map((p) => {
        const mine = lines.flatMap((l) => {
          const o = byNumber.get(l.order_number);
          return l.name === p.name && o ? [{ ...l, o }] : [];
        });
        const back = mine.filter((x) => x.o.status === "devuelto");
        const total = (list: typeof mine) => list.reduce((t, x) => t + x.quantity, 0);
        const lost = back.reduce((t, x) => t + (Number(x.o.shipping_cost ?? 0) * x.quantity) / (units.get(x.order_number) ?? 1), 0);
        const stats = [["Vendidas", String(total(mine))], ["Devueltas", String(total(back))], ["P\u00e9rdidas", money.format(lost)]];
        return (
          <article key={p.id} className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="flex h-[200px] items-center justify-center bg-[#ffffff] p-2">
              {p.image ? <img src={p.image} alt={p.name} className="max-h-full max-w-full object-contain" /> : <span className="text-sm text-slate-400">Sin foto</span>}
            </div>
            <div className="space-y-2 border-t border-slate-100 p-3">
              <div className="flex justify-between text-xs text-slate-500"><span>{p.category}</span><span>Stock {p.stock}</span></div>
              <div>
                <h2 className="line-clamp-2 text-sm font-bold">{p.name}</h2>
                <p className="text-xs text-slate-500">SKU: {p.sku || "sin asignar"}</p>
              </div>
              <dl className="grid grid-cols-[1fr_1fr_auto] gap-1">
                {stats.map(([label, value]) => <div key={label}><dt className="text-[11px] text-slate-500">{label}</dt><dd className="text-sm font-extrabold">{value}</dd></div>)}
              </dl>
              <Chart labels={labels} values={dates.map((d) => total(mine.filter((x) => day(new Date(x.o.created_at)) === d)))} />
              <p className="text-xs text-slate-400">Cifras de los &uacute;ltimos 30 d&iacute;as.</p>
              <ProductEdit id={p.id} category={p.category} stock={p.stock} /><form action={deleteProduct}>
                <input type="hidden" name="id" value={p.id} />
                <button className="text-xs text-red-600 underline">Eliminar producto</button>
              </form>
            </div>
          </article>
        );
      })}
    </div>
  );
}

export default function Page() {
  return (
    <div className="mx-auto max-w-6xl space-y-5">
      <h1 className="text-2xl font-bold">Productos</h1>
      <ProductForm />
      <Suspense fallback={<p>Cargando productos...</p>}><Content /></Suspense>
    </div>
  );
}