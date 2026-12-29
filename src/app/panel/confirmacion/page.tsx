import { Suspense } from "react";
import { createClient } from "@/lib/supabase/server";
import { Confirm, type Initial } from "./Confirm";

type Search = Promise<{ pedido?: string }>;
const states: Record<string, string> = { pendiente: "Pendiente", confirmado: "Confirmado", en_camino: "Despachado", entregado: "Entregado", no_entregado: "No entregado", devuelto: "Devuelto", cancelado: "Cancelado" };

async function Content({ searchParams }: { searchParams: Search }) {
  const { pedido } = await searchParams;
  const db = await createClient();
  const [products, orders, returns] = await Promise.all([
    db.from("confirm_products").select("id, name, cost, prices").order("name"),
    db.from("confirm_orders").select("*").order("created_at", { ascending: false }).limit(100),
    db.from("returns").select("phone").limit(1000),
  ]);
  if (products.error || orders.error) return <p role="alert">No se pudieron cargar los datos. Revisa que hayas ejecutado el SQL de confirmación.</p>;

  let initial: Initial | undefined;
  if (pedido) {
    const [{ data: o }, { data: saved }] = await Promise.all([
      db.from("orders").select("*").eq("id", pedido).maybeSingle(),
      db.from("confirm_orders").select("*").eq("order_id", pedido).maybeSingle(),
    ]);
    if (o) initial = {
      order_id: o.id, customer: o.customer, phone: o.phone ?? "", address: o.address ?? "", city: o.city ?? "",
      detail: saved?.detail ?? o.product, note: saved?.note ?? "", price: Number(o.total),
      order_date: saved?.order_date ?? new Date(o.created_at).toLocaleDateString("en-CA", { timeZone: "America/Bogota" }),
      status: states[o.status] ?? "Pendiente",
    };
  }
  return <Confirm key={pedido ?? "nuevo"} initial={initial} products={products.data} orders={orders.data} returnPhones={(returns.data ?? []).map((r) => String(r.phone ?? ""))} />;
}

export default function Page({ searchParams }: { searchParams: Search }) {
  return (
    <div className="mx-auto max-w-6xl space-y-5">
      <h1 className="text-xl font-extrabold">Confirmación de pedido</h1>
      <Suspense fallback={<p>Cargando…</p>}><Content searchParams={searchParams} /></Suspense>
    </div>
  );
}
