import { Suspense } from "react";
import { createClient } from "@/lib/supabase/server";
import { Confirm } from "./Confirm";

async function Content() {
  const db = await createClient();
  const [products, orders, returns] = await Promise.all([
    db.from("confirm_products").select("id, name, cost, prices").order("name"),
    db.from("confirm_orders").select("*").order("created_at", { ascending: false }).limit(100),
    db.from("returns").select("phone").limit(1000),
  ]);
  if (products.error || orders.error) return <p role="alert">No se pudieron cargar los datos. Revisa que hayas ejecutado el SQL de confirmación.</p>;
  return <Confirm products={products.data} orders={orders.data} returnPhones={(returns.data ?? []).map((r) => String(r.phone ?? ""))} />;
}

export default function Page() {
  return (
    <div className="mx-auto max-w-6xl space-y-5">
      <h1 className="text-xl font-extrabold">Confirmación de pedido</h1>
      <Suspense fallback={<p>Cargando…</p>}><Content /></Suspense>
    </div>
  );
}
