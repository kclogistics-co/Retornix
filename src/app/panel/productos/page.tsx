import { Suspense } from "react";
import { createClient } from "@/lib/supabase/server";
import { deleteProduct } from "./actions";
import { Chart } from "./Chart";
import { ProductForm } from "./ProductForm";

type Order = { product: string; status: string; shipping_cost: number | null; created_at: string };
const money = new Intl.NumberFormat("es-CO", { style: "currency", currency: "COP", maximumFractionDigits: 0 });
const day = (d: Date) => new Intl.DateTimeFormat("en-CA", { timeZone: "America/Bogota" }).format(d);
const clean = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();

async function Content() {
  const db = await createClient();
  const now = Date.now();
  const dates = Array.from({ length: 30 }, (_, i) => day(new Date(now - (29 - i) * 86400000)));
  const labels = dates.map((d) => `${d.slice(8)}/${d.slice(5, 7)}`);
  const products = await db.from("products").select("id, name, sku, category, stock, image").order("created_at", { ascending: false }).limit(200);
  if (products.error) return <p role="alert">No se pudo cargar. Revisa el SQL de productos.</p>;
  const orders: Order[] = [];
  for (let from = 0; ; from += 1000) {
    const { data, error } = await db.from("orders").select("product, status, shipping_cost, created_at").gte("created_at", `${dates[0]}T00:00:00-05:00`).neq("status", "cancelado").order("id").range(from, from + 999);
    if (error) return <p role="alert">No se pudieron cargar los pedidos.</p>;
    orders.push(...data);
    if (data.length < 1000) break;
  }
  if (!products.data.length) return <p className="text-sm text-slate-500">A&uacute;n no hay productos.</p>;

  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
      {products.data.map((p) => {
        const mine = orders.filter((o) => clean(o.product).includes(clean(p.name)));
        const back = mine.filter((o) => o.status === "devuelto");
        const stats = [["Ventas", String(mine.length)], ["Devoluciones", String(back.length)], ["P\u00e9rdidas", money.format(back.reduce((t, o) => t + Number(o.shipping_cost ?? 0), 0))]];
        return (
          <article key={p.id} className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="flex h-52 items-center justify-center bg-[#ffffff] p-3">
              {p.image ? <img src={p.image} alt={p.name} className="max-h-full max-w-full object-contain" /> : <span className="text-sm text-slate-400">Sin foto</span>}
            </div>
            <div className="space-y-3 border-t border-slate-100 p-4">
              <div className="flex justify-between text-xs text-slate-500"><span>{p.category}</span><span>Stock {p.stock}</span></div>
              <div>
                <h2 className="font-extrabold">{p.name}</h2>
                <p className="text-xs text-slate-500">SKU: {p.sku || "sin asignar"}</p>
              </div>
              <dl className="grid grid-cols-3 gap-2">
                {stats.map(([label, value]) => <div key={label}><dt className="text-xs text-slate-500">{label}</dt><dd className="font-extrabold">{value}</dd></div>)}
              </dl>
              <Chart labels={labels} values={dates.map((d) => mine.filter((o) => day(new Date(o.created_at)) === d).length)} />
              <p className="text-xs text-slate-400">Cifras de los &uacute;ltimos 30 d&iacute;as.</p>
              <form action={deleteProduct}>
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