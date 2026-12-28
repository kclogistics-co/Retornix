import { Suspense } from "react";
import { createClient } from "@/lib/supabase/server";
import { count, type Row } from "./analysis";
import { Recommend } from "./Recommend";

const card = "rounded-xl border border-slate-200 bg-white p-5";

function List({ title, items, empty }: { title: string; items: [string, number][]; empty: string }) {
  return (
    <section className={card}>
      <h2 className="font-bold">{title}</h2>
      {items.map(([name, n]) => <p key={name} className="mt-2 flex justify-between gap-3 text-sm"><span>{name}</span><b>{n}</b></p>)}
      {!items.length && <p className="mt-2 text-sm text-slate-500">{empty}</p>}
    </section>
  );
}

async function Content() {
  const db = await createClient();
  const { data, error } = await db.from("returns").select("*").limit(1000);
  if (error) return <p role="alert">No se pudieron cargar los datos.</p>;
  const rows = data as Row[];
  const clients = new Map(rows.map((r) => [r.phone, r.customer]));

  return (
    <>
      <p className="text-sm text-slate-500">Estos cuadros son conteos de tus datos, no inteligencia artificial.</p>
      <div className="grid gap-4 md:grid-cols-2">
        <List title="Productos más devueltos" items={count(rows, (r) => r.product.replace(/ x\d+$/, ""))} empty="Sin datos." />
        <List title="Motivos" items={count(rows, (r) => r.reason)} empty="Sin datos." />
        <List title="Clientes con devoluciones repetidas" items={count(rows, (r) => r.phone).filter(([, n]) => n > 1).map(([p, n]) => [`${clients.get(p)} · ${p}`, n])} empty="Ningún celular se repite." />
        <List title="Transportadoras con más devoluciones" items={count(rows, (r) => r.carrier ?? "")} empty="Sin transportadora asignada." />
        <List title="Ciudades con más devoluciones" items={count(rows, (r) => r.city)} empty="Sin datos." />
        <List title="Datos por completar" items={[["Casos sin motivo confirmado", rows.filter((r) => r.reason === "Otro").length], ["Casos sin costo de envío", rows.filter((r) => !Number(r.return_cost)).length]]} empty="" />
      </div>
      <Recommend ready={!!process.env.ANTHROPIC_API_KEY} />
    </>
  );
}

export default function Page() {
  return (
    <div className="mx-auto max-w-6xl space-y-5">
      <h1 className="text-xl font-extrabold">Inteligencia artificial</h1>
      <Suspense fallback={<p>Cargando…</p>}><Content /></Suspense>
    </div>
  );
}
