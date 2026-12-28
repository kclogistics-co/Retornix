import Image from "next/image";
import { Suspense } from "react";
import { createClient } from "@/lib/supabase/server";
import { assignCarrier, saveSent } from "./actions";

const carriers = [
  ["Interrapidísimo", "interrapidisimo"], ["Servientrega", "servientrega"], ["TCC", "tcc"], ["Coordinadora", "coordinadora"],
  ["Envía", "envia"], ["99 Minutos", "99minutos"], ["Veloces", "veloces"],
];
const pesos = new Intl.NumberFormat("es-CO", { style: "currency", currency: "COP", maximumFractionDigits: 0 });
const card = "rounded-xl border border-slate-200 bg-white p-5";

type Item = { name: string; file: string; returns: number; cost: number; sent: number; rate: number | null };

const Logo = ({ c }: { c: Item }) => <Image src={`/carriers/${c.file}.png`} alt={c.name} width={80} height={44} className="h-11 w-20 rounded object-contain" />;

function Ranking({ title, list, value, empty }: { title: string; list: Item[]; value: (c: Item) => string; empty: string }) {
  return (
    <section className={card}>
      <h2 className="font-bold">{title}</h2>
      {list.length ? (
        <ol className="mt-4 space-y-3">
          {list.map((c, i) => (
            <li key={c.name} className="flex items-center gap-3">
              <span className={`grid size-8 shrink-0 place-items-center rounded-full text-sm font-extrabold ${i === 0 ? "bg-blue-700 text-white" : "bg-slate-100"}`}>{i + 1}</span>
              <Logo c={c} />
              <span className="flex-1 font-semibold">{c.name}</span>
              <b>{value(c)}</b>
            </li>
          ))}
        </ol>
      ) : <p className="mt-3 text-sm text-slate-500">{empty}</p>}
    </section>
  );
}

async function Content() {
  const db = await createClient();
  const [returns, shipments] = await Promise.all([
    db.from("returns").select("id, reference, customer, carrier, return_cost").limit(1000),
    db.from("carrier_shipments").select("carrier, sent"),
  ]);
  if (returns.error || shipments.error) return <p role="alert">No se pudieron cargar los datos. Revisa que hayas ejecutado el SQL de transportadoras.</p>;

  const items: Item[] = carriers.map(([name, file]) => {
    const mine = returns.data.filter((r) => r.carrier === name);
    const sent = shipments.data.find((s) => s.carrier === name)?.sent ?? 0;
    return {
      name, file, sent, returns: mine.length,
      cost: mine.reduce((t, r) => t + Number(r.return_cost ?? 0), 0),
      rate: sent > 0 && sent >= mine.length ? ((sent - mine.length) / sent) * 100 : null,
    };
  });
  const unassigned = returns.data.filter((r) => !r.carrier);

  return (
    <>
      <div className="grid gap-4 lg:grid-cols-2">
        <Ranking title="Con más devoluciones" list={items.filter((c) => c.returns).sort((a, b) => b.returns - a.returns)} value={(c) => `${c.returns}`} empty="Aún no hay devoluciones asignadas." />
        <Ranking title="Más efectivas" list={items.filter((c) => c.rate !== null).sort((a, b) => b.rate! - a.rate!)} value={(c) => `${c.rate!.toFixed(1)} %`} empty="Escribe abajo cuántos envíos hiciste con cada una." />
      </div>

      <section className={card}>
        <h2 className="font-bold">Envíos por transportadora</h2>
        <p className="text-sm text-slate-500">Escribe el total de envíos del mismo periodo que tus devoluciones. Efectividad = envíos sin devolución ÷ envíos.</p>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {items.map((c) => (
            <div key={c.name} className="rounded-lg border border-slate-200 p-4">
              <div className="flex items-center gap-3"><Logo c={c} /><b>{c.name}</b></div>
              <p className="mt-3 text-sm text-slate-600">{c.returns} devoluciones · {pesos.format(c.cost)} en fletes</p>
              <form key={c.sent} action={saveSent} className="mt-3 flex gap-2">
                <input type="hidden" name="carrier" value={c.name} />
                <input name="sent" type="number" min={0} step={1} required defaultValue={c.sent || ""} placeholder="Envíos" aria-label={`Envíos con ${c.name}`} className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm" />
                <button className="rounded-md bg-blue-700 px-3 text-sm font-bold text-white">Guardar</button>
              </form>
            </div>
          ))}
        </div>
      </section>

      {!!unassigned.length && (
        <section className={card}>
          <h2 className="font-bold">Devoluciones sin transportadora</h2>
          {unassigned.map((r) => (
            <form key={r.id} action={assignCarrier} className="mt-3 flex flex-wrap items-center gap-3 text-sm">
              <input type="hidden" name="id" value={r.id} />
              <span className="min-w-60 flex-1">{r.reference} · {r.customer}</span>
              <select name="carrier" required defaultValue="" aria-label="Transportadora" className="rounded-md border border-slate-300 bg-white px-3 py-2">
                <option value="" disabled>Selecciona</option>
                {carriers.map(([n]) => <option key={n}>{n}</option>)}
              </select>
              <button className="rounded-md border border-slate-300 px-3 py-2 font-bold">Asignar</button>
            </form>
          ))}
        </section>
      )}
    </>
  );
}

export default function Page() {
  return (
    <div className="mx-auto max-w-6xl space-y-5">
      <h1 className="text-xl font-extrabold">Ranking de transportadoras</h1>
      <Suspense fallback={<p>Cargando ranking…</p>}><Content /></Suspense>
    </div>
  );
}
