import { Suspense } from "react";
import { createClient } from "@/lib/supabase/server";
import { ReturnForm } from "../devoluciones/ReturnForm";
import { statuses } from "../devoluciones/statuses";

const pesos = new Intl.NumberFormat("es-CO", { style: "currency", currency: "COP", maximumFractionDigits: 0 });
const colors: Record<string, string> = { solicitada: "#f0b04f", en_transito: "#8b5cf6", recibida: "#2563eb", cerrada: "#14b8a6", rechazada: "#ef6674" };
const card = "rounded-xl border border-slate-200 bg-white p-5";

async function Content() {
  const db = await createClient();
  const [member, returns, orders, undelivered, claims] = await Promise.all([
    db.from("company_members").select("company_id").limit(1).maybeSingle(),
    db.from("returns").select("*").order("return_date", { ascending: false }).limit(1000),
    db.from("orders").select("id", { count: "exact", head: true }),
    db.from("orders").select("id", { count: "exact", head: true }).eq("status", "no_entregado"),
    db.rpc("claims_summary").single<{ pending: number; recovered: number; lost: number }>(),
  ]);
  if (returns.error) return <p role="alert">No se pudieron cargar los datos.</p>;

  const rows = returns.data;
  const sum = (key: "return_cost" | "product_cost" | "ad_cost" | "admin_cost" | "recovered") => rows.reduce((t, r) => t + Number(r[key] ?? 0), 0);
  // Pérdida real: solo gastos. El precio de venta no cobrado no se suma.
  const lost = rows.reduce((t, r) => t + Math.max(Number(r.return_cost ?? 0) + Number(r.product_cost ?? 0) + Number(r.ad_cost ?? 0) + Number(r.admin_cost ?? 0) - Number(r.recovered ?? 0), 0), 0);
  const breakdown = [
    ["Fletes", sum("return_cost")], ["Producto perdido (precio proveedor)", sum("product_cost")],
    ["Publicidad", sum("ad_cost")], ["Gastos administrativos", sum("admin_cost")], ["Menos: recuperado", -sum("recovered")],
  ] as const;
  const unsold = rows.reduce((t, r) => t + Number(r.value ?? 0), 0);
  const returnedOrders = new Set(rows.map((r) => r.order_id).filter(Boolean)).size;

  const stats = [
    ["Costo de envíos devueltos", pesos.format(sum("return_cost")), "Fletes registrados"],
    ["Casos registrados", String(rows.length), "Devoluciones"],
    ["Casos pendientes", String(rows.filter((r) => !["cerrada", "rechazada"].includes(r.status)).length), "Requieren seguimiento"],
    ["Valor recuperado", pesos.format(sum("recovered") + Number(claims.data?.recovered ?? 0)), "Recuperación registrada"],
  ];
  const extra = [
    ["Ventas no cobradas (no es pérdida)", pesos.format(unsold)],
    ["Total de pedidos", orders.count ?? "Sin datos"],
    ["Tasa de devoluciones (pedidos asociados)", orders.count ? `${((returnedOrders / orders.count) * 100).toFixed(1)} %` : "Sin datos"],
    ["Reclamaciones pendientes", claims.data?.pending ?? "Sin datos"],
    ["Pedidos no entregados", undelivered.count ?? "Sin datos"],
  ];

  const [year, month] = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Bogota" }).format(new Date()).split("-").map(Number);
  const months = [5, 4, 3, 2, 1, 0].map((back) => {
    const d = new Date(Date.UTC(year, month - 1 - back, 1));
    const key = d.toISOString().slice(0, 7);
    return { name: d.toLocaleDateString("es-CO", { month: "short", timeZone: "UTC" }), total: rows.filter((r) => r.return_date.startsWith(key)).length };
  });
  const max = Math.max(1, ...months.map((m) => m.total));

  let angle = 0;
  const byStatus = Object.entries(statuses).map(([key, name]) => ({ key, name, total: rows.filter((r) => r.status === key).length }));
  const slices = byStatus.map((s) => {
    const from = angle;
    angle += (s.total / Math.max(rows.length, 1)) * 360;
    return `${colors[s.key]} ${from}deg ${angle}deg`;
  });

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-xl font-extrabold">Resumen ejecutivo</h1>
          <p className="text-sm text-slate-500">Monitorea tus devoluciones y su impacto en la rentabilidad.</p>
        </div>
        {member.data && <ReturnForm companyId={member.data.company_id} />}
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map(([label, value, hint]) => (
          <div key={label} className={card}>
            <p className="text-sm text-slate-500">{label}</p>
            <p className="mt-3 text-2xl font-extrabold">{value}</p>
            <p className="mt-1 text-xs text-slate-500">{hint}</p>
          </div>
        ))}
      </div>

      <section className={card}>
        <h2 className="font-bold">Pérdida real desglosada</h2>
        {breakdown.map(([label, value]) => <p key={label} className="mt-2 flex justify-between gap-3 text-sm"><span>{label}</span><span>{pesos.format(value)}</span></p>)}
        <p className="mt-3 flex justify-between gap-3 border-t border-slate-200 pt-3 text-lg font-extrabold"><span>Pérdida real</span><span>{pesos.format(lost)}</span></p>
      </section>

      <div className="grid gap-4 lg:grid-cols-[1.6fr_1fr]">
        <section className={card}>
          <h2 className="font-bold">Devoluciones de los últimos 6 meses</h2>
          <div className="mt-6 flex h-44 items-end gap-5">
            {months.map((m) => (
              <div key={m.name} className="flex h-full flex-1 flex-col items-center justify-end gap-1 text-xs text-slate-500">
                <b>{m.total}</b>
                <div className="w-full max-w-8 rounded-t bg-gradient-to-t from-[#2563eb] to-[#2DD4BF]" style={{ height: `${(m.total / max) * 75}%` }} />
                {m.name}
              </div>
            ))}
          </div>
        </section>
        <section className={card}>
          <h2 className="font-bold">Estado de los casos</h2>
          <div className="mt-5 flex flex-wrap items-center gap-6">
            <div className="grid size-32 place-items-center rounded-full" style={{ background: rows.length ? `conic-gradient(${slices.join(",")})` : "#e2e8f0" }}>
              <span className="grid size-20 place-items-center rounded-full bg-white text-xl font-extrabold">{rows.length}</span>
            </div>
            <ul className="space-y-1 text-sm">
              {byStatus.map((s) => <li key={s.key} className="flex items-center gap-2"><span className="size-2 rounded-full" style={{ background: colors[s.key] }} />{s.name}: <b>{s.total}</b></li>)}
            </ul>
          </div>
        </section>
      </div>

      <section className={card}>
        <h2 className="font-bold">Actividad reciente</h2>
        {rows.length ? (
          <div className="mt-3 overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead className="text-slate-500"><tr>{["Guía o referencia", "Cliente", "Producto", "Costo envío", "Estado"].map((h) => <th key={h} className="p-2 font-semibold">{h}</th>)}</tr></thead>
              <tbody>
                {rows.slice(0, 5).map((r) => (
                  <tr key={r.id} className="border-t border-slate-200">
                    <td className="p-2 font-semibold">{r.reference}</td>
                    <td className="p-2">{r.customer}<span className="block text-slate-500">{r.city}</span></td>
                    <td className="p-2">{r.product}</td>
                    <td className="p-2">{pesos.format(r.return_cost ?? 0)}</td>
                    <td className="p-2">{statuses[r.status as keyof typeof statuses] ?? r.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : <p className="mt-3 text-sm text-slate-500">Aún no hay devoluciones.</p>}
      </section>

      <dl className="divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white">
        {extra.map(([label, value]) => (
          <div key={label} className="flex justify-between gap-4 px-5 py-3 text-sm"><dt>{label}</dt><dd className="font-semibold">{value}</dd></div>
        ))}
      </dl>
    </>
  );
}

export default function Dashboard() {
  return (
    <div className="mx-auto max-w-6xl space-y-5">
      <Suspense fallback={<p>Cargando resumen…</p>}><Content /></Suspense>
    </div>
  );
}
