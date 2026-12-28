import { Suspense } from "react";
import { createClient } from "@/lib/supabase/server";

async function Count({ status }: { status?: string }) {
  const db = await createClient();
  let query = db.from("orders").select("id", { count: "exact", head: true });
  if (status) query = query.eq("status", status);
  const { count, error } = await query;
  return <>{error || count === null ? "Sin datos" : count}</>;
}

async function ReturnStat({ label }: { label: string }) {
  const db = await createClient();
  const [summary, orders] = await Promise.all([
    db.rpc("returns_summary").single<{ total: number; orders_returned: number; cost: number }>(),
    db.from("orders").select("id", { count: "exact", head: true }),
  ]);
  if (summary.error) return <>Sin datos</>;
  const { total, orders_returned, cost } = summary.data;
  if (label === "Total de devoluciones") return <>{total}</>;
  if (label === "Costos de logística inversa") return <>{new Intl.NumberFormat("es-CO", { style: "currency", currency: "COP", maximumFractionDigits: 0 }).format(cost)}</>;
  return <>{orders.count ? `${((orders_returned / orders.count) * 100).toFixed(1)} %` : "Sin datos"}</>;
}

const pesos = new Intl.NumberFormat("es-CO", { style: "currency", currency: "COP", maximumFractionDigits: 0 });

async function ClaimStat({ label }: { label: string }) {
  const db = await createClient();
  const [claims, returns] = await Promise.all([
    db.rpc("claims_summary").single<{ pending: number; recovered: number; lost: number }>(),
    db.rpc("returns_summary").single<{ cost: number; recovered: number; lost: number }>(),
  ]);
  if (claims.error || returns.error) return <>Sin datos</>;
  if (label === "Reclamaciones pendientes") return <>{claims.data.pending}</>;
  if (label === "Dinero recuperado") return <>{pesos.format(Number(claims.data.recovered) + Number(returns.data.recovered))}</>;
  return <>{pesos.format(Number(claims.data.lost) + Number(returns.data.lost) + Number(returns.data.cost))}</>;
}

const money = ["Dinero perdido", "Dinero recuperado", "Costos de logística inversa"];
const counts = ["Total de pedidos", "Total de devoluciones", "Tasa de devoluciones", "Reclamaciones pendientes", "Pedidos no entregados"];

export default function Dashboard() {
  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <h1 className="text-2xl font-bold">Dashboard</h1>

      <dl className="grid rounded-lg bg-[#0B1B33] text-white sm:grid-cols-3">
        {money.map((label) => (
          <div key={label} className="border-white/10 p-5 sm:border-l sm:first:border-l-0">
            <dt className="text-sm text-slate-300">{label}</dt>
            <dd className="mt-2 text-lg font-semibold text-[#2DD4BF]">
              {label === "Costos de logística inversa" ? <Suspense fallback="..."><ReturnStat label={label} /></Suspense> : <Suspense fallback="..."><ClaimStat label={label} /></Suspense>}
            </dd>
          </div>
        ))}
      </dl>

      <dl className="divide-y divide-slate-200 rounded-lg border border-slate-200 bg-white">
        {counts.map((label) => (
          <div key={label} className="flex justify-between gap-4 px-5 py-3 text-sm">
            <dt>{label}</dt>
            <dd className="text-slate-500">
              {label === "Total de pedidos" || label === "Pedidos no entregados" ? (
                <Suspense fallback="..."><Count status={label === "Pedidos no entregados" ? "no_entregado" : undefined} /></Suspense>
              ) : label === "Total de devoluciones" || label === "Tasa de devoluciones" ? (
                <Suspense fallback="..."><ReturnStat label={label} /></Suspense>
              ) : label === "Reclamaciones pendientes" ? (
                <Suspense fallback="..."><ClaimStat label={label} /></Suspense>
              ) : "Sin datos"}
            </dd>
          </div>
        ))}
      </dl>

      <section className="rounded-lg border border-dashed border-slate-300 bg-white p-8 text-center">
        <h2 className="font-semibold">Evolución por periodo</h2>
        <p className="mt-2 text-sm text-slate-600">La gráfica aparecerá cuando existan pedidos registrados.</p>
      </section>
    </div>
  );
}
