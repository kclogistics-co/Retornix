import { Suspense } from "react";
import { createClient } from "@/lib/supabase/server";
import { saveRules } from "./actions";

const card = "rounded-xl border border-slate-200 bg-white p-5";
const field = "mt-1 block w-full rounded-md border border-slate-300 px-3 py-2 font-normal";
type Row = { id: string; reference: string; customer: string; phone: string; status: string; return_date: string; return_cost: number; assignee: string };

async function Content() {
  const db = await createClient();
  const [returns, settings] = await Promise.all([
    db.from("returns").select("id, reference, customer, phone, status, return_date, return_cost, assignee").limit(1000),
    db.from("alert_settings").select("*").maybeSingle(),
  ]);
  if (returns.error || settings.error) return <p role="alert">No se pudieron cargar los datos. Revisa que hayas ejecutado el SQL de automatizaciones.</p>;
  const rules = settings.data ?? { days_pending: 7, repeat_limit: 2, assignee: "" };
  const rows = returns.data as Row[];
  const open = rows.filter((r) => !["cerrada", "rechazada"].includes(r.status));
  const age = (r: Row) => Math.floor((Date.now() - Date.parse(r.return_date)) / 86_400_000);
  const times = new Map<string, number>();
  for (const r of rows) times.set(r.phone, (times.get(r.phone) ?? 0) + 1);

  const alerts = [
    [`Casos abiertos hace más de ${rules.days_pending} días`, open.filter((r) => age(r) > rules.days_pending).map((r) => `${r.customer} · ${r.reference} · ${age(r)} días · ${r.assignee || "sin responsable"}`)],
    [`Clientes con ${rules.repeat_limit} o más devoluciones`, [...times].filter(([p, n]) => p && n >= rules.repeat_limit).map(([p, n]) => `${rows.find((r) => r.phone === p)?.customer} · ${p} · ${n} casos`)],
    ["Casos sin costo de envío", rows.filter((r) => !Number(r.return_cost)).map((r) => `${r.customer} · ${r.reference}`)],
  ] as [string, string[]][];

  return (
    <>
      <form key={JSON.stringify(rules)} action={saveRules} className={`${card} grid gap-4 text-sm font-bold sm:grid-cols-3`}>
        <h2 className="text-base sm:col-span-3">Reglas</h2>
        <label>Avisar si sigue abierto (días)<input name="days_pending" type="number" min={1} max={365} required defaultValue={rules.days_pending} className={field} /></label>
        <label>Cliente repetido desde (casos)<input name="repeat_limit" type="number" min={2} max={100} required defaultValue={rules.repeat_limit} className={field} /></label>
        <label>Responsable de casos nuevos<input name="assignee" maxLength={80} defaultValue={rules.assignee} placeholder="Nombre" className={field} /></label>
        <button className="rounded-md bg-blue-700 py-2 text-white sm:col-span-3">Guardar reglas</button>
      </form>
      {alerts.map(([title, list]) => (
        <details key={title} className={card} open={list.length > 0 && list.length <= 5}>
          <summary className="cursor-pointer font-bold">{title}: {list.length}</summary>
          {list.map((x) => <p key={x} className="mt-2 text-sm">{x}</p>)}
        </details>
      ))}
      <p className="text-sm text-slate-500">Las alertas se ven en esta pantalla. El envío por correo o WhatsApp aún no está conectado.</p>
    </>
  );
}

export default function Page() {
  return (
    <div className="mx-auto max-w-6xl space-y-5">
      <h1 className="text-xl font-extrabold">Automatizaciones</h1>
      <Suspense fallback={<p>Cargando…</p>}><Content /></Suspense>
    </div>
  );
}
