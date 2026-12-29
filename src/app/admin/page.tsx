import { Suspense } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";

type Overview = {
  companies: number; users: number; active_users: number; returns: number; recovered: number; lost: number; tickets: number; demos: number;
  latest: { name: string; created_at: string }[];
  growth: { month: string; total: number }[];
};
const money = new Intl.NumberFormat("es-CO", { style: "currency", currency: "COP", maximumFractionDigits: 0 });
const date = new Intl.DateTimeFormat("es-CO", { timeZone: "America/Bogota" });
const card = "rounded-xl border border-slate-200 bg-white p-5 shadow-sm";

async function General() {
  const db = await createClient();
  const { data, error } = await db.rpc("admin_overview");
  if (error) return <p role="alert">No se pudieron cargar los indicadores. Revisa el SQL 007 y vuelve a iniciar sesión.</p>;
  const d = data as Overview;
  const stats = [
    ["Empresas registradas", d.companies], ["Usuarios activos, 30 días", d.active_users],
    ["Suscripciones activas", 0], ["Ingresos mensuales (MRR)", money.format(0)],
    ["Ingresos anuales (ARR)", money.format(0)], ["Devoluciones gestionadas", d.returns],
    ["Dinero recuperado", money.format(d.recovered)], ["Pérdidas identificadas", money.format(d.lost)],
  ];
  const max = Math.max(1, ...d.growth.map((g) => g.total));

  return (
    <div className="space-y-5">
      <dl className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map(([label, value]) => (
          <div key={label} className={card}>
            <dt className="text-sm text-slate-500">{label}</dt>
            <dd className="mt-2 text-2xl font-extrabold">{value}</dd>
          </div>
        ))}
      </dl>
      <p className="text-sm text-slate-500">Las suscripciones e ingresos están en cero porque aún no existen planes ni cobros.</p>

      <div className="grid gap-4 lg:grid-cols-2">
        <section className={card}>
          <h2 className="font-bold">Crecimiento de empresas</h2>
          <div className="mt-4 flex h-44 items-end gap-3">
            {d.growth.map((g) => (
              <div key={g.month} className="flex h-full flex-1 flex-col items-center justify-end gap-1 text-xs">
                <span>{g.total}</span>
                <div className="w-full rounded-t bg-gradient-to-t from-brand to-teal" style={{ height: `${(g.total / max) * 75}%` }} />
                <span className="text-slate-500">{g.month}</span>
              </div>
            ))}
          </div>
        </section>
        <section className={card}>
          <h2 className="font-bold">Últimas empresas registradas</h2>
          {d.latest.length === 0 && <p className="mt-3 text-sm text-slate-500">Aún no hay empresas.</p>}
          {d.latest.map((c) => (
            <p key={c.created_at} className="flex justify-between border-b border-slate-100 py-2 text-sm"><span>{c.name}</span><span className="text-slate-500">{date.format(new Date(c.created_at))}</span></p>
          ))}
        </section>
      </div>

      <section className={card}>
        <h2 className="font-bold">Pendientes de atención</h2>
        <p className="mt-3 text-sm"><Link href="/panel/soporte" className="font-bold text-brand">{d.tickets} tickets sin resolver</Link></p>
        <p className="mt-1 text-sm">{d.demos} solicitudes de demostración recibidas. {d.users} usuarios registrados.</p>
      </section>
    </div>
  );
}

export default function Page() {
  return (
    <Suspense fallback={<p>Cargando indicadores...</p>}>
      <General />
    </Suspense>
  );
}
