import { createClient } from "@/lib/supabase/server";

const names: Record<string, string> = { confirmacion: "Confirmaci\u00f3n", guia: "Gu\u00eda generada", reparto: "En reparto", oficina: "Reclamar en oficina", ultimo_aviso: "\u00daltimo aviso", novedad: "Novedad", guia_cancelada: "Gu\u00eda cancelada", gracias: "Agradecimiento" };
const when = new Intl.DateTimeFormat("es-CO", { timeZone: "America/Bogota", dateStyle: "medium", timeStyle: "short" });
type Client = { customer: string; phone: string | null; guide: string | null; number: string };
type Row = { id: string; stage: string; body: string; sent_at: string; orders: Client };
const clean = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

export function matches(q: string, o: Client) {
  const t = clean(q.trim()); return !t || ` ${clean(o.customer)}`.includes(` ${t}`) || clean(`${o.phone ?? ""} ${o.guide ?? ""} ${o.number}`).includes(t);
}

export async function History({ q }: { q: string }) {
  const db = await createClient();
  const { data, error } = await db.from("message_history").select("id, stage, body, sent_at, orders(customer, phone, guide, number)").order("sent_at", { ascending: false }).limit(1000);
  if (error) return <p role="alert">No se pudo cargar el historial.</p>;
  const groups = new Map<string, Row[]>();
  for (const row of data as unknown as Row[]) {
    if (!matches(q, row.orders)) continue;
    const key = row.orders.phone || row.orders.customer;
    groups.set(key, [...(groups.get(key) ?? []), row]);
  }
  return (
    <section className="space-y-3 pt-4">
      <h2 className="text-lg font-extrabold">Historial por cliente</h2>
      {!groups.size && <p className="text-sm text-slate-500">No hay mensajes en el historial.</p>}
      {[...groups].map(([key, rows]) => (
        <details key={key} className="rounded-2xl border border-slate-200 bg-white p-4 text-sm shadow-sm">
          <summary className="cursor-pointer font-bold">{rows[0].orders.customer} | {rows[0].orders.phone} | Mensajes: {rows.length} | {when.format(new Date(rows[0].sent_at))}</summary>
          {rows.map((r) => (
            <div key={r.id} className="mt-3 border-t border-slate-100 pt-3">
              <p className="font-bold">{names[r.stage]} | {when.format(new Date(r.sent_at))} | {"Gu\u00eda"} {r.orders.guide || "sin asignar"}</p>
              <p className="mt-2 whitespace-pre-wrap rounded-xl bg-soft p-3">{r.body}</p>
            </div>
          ))}
        </details>
      ))}
    </section>
  );
}