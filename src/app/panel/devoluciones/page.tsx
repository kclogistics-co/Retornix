import { Suspense } from "react";
import { createClient } from "@/lib/supabase/server";
import { updateStatus } from "./actions";
import { ReturnForm } from "./ReturnForm";
import { statuses } from "./statuses";

const money = new Intl.NumberFormat("es-CO", { style: "currency", currency: "COP", maximumFractionDigits: 0 });
const date = new Intl.DateTimeFormat("es-CO", { timeZone: "America/Bogota", dateStyle: "short", timeStyle: "short" });
const label = (s: string) => statuses[s as keyof typeof statuses] ?? s;

async function Returns() {
  const db = await createClient();
  const { data, error } = await db
    .from("returns")
    .select("*, orders(number, product), return_history(id, status, created_at)")
    .order("created_at", { ascending: false })
    .limit(100);

  if (error) return <p role="alert">No se pudieron cargar las devoluciones.</p>;
  if (!data.length) return <p className="text-sm text-slate-600">Aún no hay devoluciones registradas.</p>;

  return (
    <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white">
      <table className="w-full text-left text-sm">
        <thead className="bg-soft">
          <tr>{["Pedido", "Producto", "Motivo", "Cantidad", "Valor", "Costo", "Responsable", "Estado", "Historial"].map((h) => <th key={h} className="p-3">{h}</th>)}</tr>
        </thead>
        <tbody>
          {data.map((r) => (
            <tr key={r.id} className="border-t border-slate-200 align-top">
              <td className="p-3 font-semibold">{r.orders?.number}</td>
              <td className="p-3">{r.orders?.product}</td>
              <td className="p-3">{r.reason}<span className="block text-slate-500">{r.notes}</span></td>
              <td className="p-3">{r.quantity}</td>
              <td className="p-3">{money.format(r.value)}</td>
              <td className="p-3">{money.format(r.return_cost)}</td>
              <td className="p-3">{r.responsible}</td>
              <td className="p-3">
                <form action={updateStatus} className="flex gap-2">
                  <input type="hidden" name="id" value={r.id} />
                  <select key={r.status} name="status" defaultValue={r.status} aria-label="Estado" className="rounded-md border border-slate-300 bg-white px-2 py-1">
                    {Object.entries(statuses).map(([v, t]) => <option key={v} value={v}>{t}</option>)}
                  </select>
                  <button className="rounded-md border border-slate-300 px-2">Guardar</button>
                </form>
              </td>
              <td className="p-3">
                <details>
                  <summary>Ver</summary>
                  {[...r.return_history].sort((a, b) => a.id - b.id).map((h) => (
                    <p key={h.id} className="whitespace-nowrap">{date.format(new Date(h.created_at))}: {label(h.status)}</p>
                  ))}
                </details>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function Page() {
  return (
    <div className="mx-auto max-w-6xl space-y-5">
      <h1 className="text-2xl font-bold">Devoluciones</h1>
      <ReturnForm />
      <Suspense fallback={<p>Cargando devoluciones...</p>}>
        <Returns />
      </Suspense>
    </div>
  );
}
