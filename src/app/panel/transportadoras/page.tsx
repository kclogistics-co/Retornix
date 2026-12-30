import Image from "next/image";
import { Suspense } from "react";
import { createClient } from "@/lib/supabase/server";
import { assignCarrier } from "./actions";
import { CarrierList } from "./CarrierList";

const carriers = [
  ["Interrapidísimo", "interrapidisimo"], ["Servientrega", "servientrega"], ["TCC", "tcc"], ["Coordinadora", "coordinadora"],
  ["Envía", "envia"], ["99 Minutos", "99minutos"], ["Veloces", "veloces"],
];
const pesos = new Intl.NumberFormat("es-CO", { style: "currency", currency: "COP", maximumFractionDigits: 0 });
const card = "rounded-xl border border-slate-200 bg-white p-5";

type Item = { name: string; file: string; returns: number; cost: number; sent: number; delivered: number; rate: number | null };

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
  const orders: { carrier: string; status: string }[] = [];
  for (let from = 0; ; from += 1000) {
    const { data, error } = await db.from("orders").select("carrier, status").order("id").range(from, from + 999);
    if (error) return <p role="alert">No se pudieron cargar los pedidos.</p>;
    orders.push(...data);
    if (data.length < 1000) break;
  }
  const returns = await db.from("returns").select("id, reference, customer, carrier, return_cost, orders(carrier)").limit(1000);
  if (returns.error) return <p role="alert">No se pudieron cargar las devoluciones.</p>;

  const key = (s: unknown) => String(s ?? "").normalize("NFD").replace(/[^a-zA-Z0-9]/g, "").toLowerCase();
  const rows = returns.data.map((r) => ({ ...r, key: key(r.carrier || (r.orders as unknown as { carrier?: string } | null)?.carrier) }));
  const items: Item[] = carriers.map(([name, file]) => {
    const mine = orders.filter((o) => key(o.carrier) === file);
    const delivered = mine.filter((o) => o.status === "entregado").length;
    const returned = mine.filter((o) => o.status === "devuelto").length;
    const back = rows.filter((r) => r.key === file);
    return {
      name, file, delivered, sent: mine.length, returns: back.length,
      cost: back.reduce((t, r) => t + Number(r.return_cost ?? 0), 0),
      rate: delivered + returned ? (delivered / (delivered + returned)) * 100 : null,
    };
  });
  const unassigned = rows.filter((r) => !carriers.some(([, file]) => file === r.key));

  return (
    <>
      <div className="space-y-4">
        <Ranking title="Con más devoluciones" list={items.filter((c) => c.returns).sort((a, b) => b.returns - a.returns)} value={(c) => `${c.returns}`} empty="Aún no hay devoluciones asignadas." />
        <Ranking title="Más efectivas" list={items.filter((c) => c.rate !== null).sort((a, b) => b.rate! - a.rate!)} value={(c) => `${c.rate!.toFixed(1)} %`} empty="Todavia no hay pedidos entregados o devueltos." />
      </div>

      <section className={card}>
        <h2 className="font-bold">Envíos por transportadora</h2>
        <p className="text-sm text-slate-500">Calculado desde tus pedidos. Efectividad = entregados &divide; (entregados + devueltos).</p>
        <CarrierList items={items} />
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
