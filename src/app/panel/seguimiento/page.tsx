import { Suspense } from "react";
import { createClient } from "@/lib/supabase/server";
import { markSent, saveTemplate } from "./actions";

const stages: Record<string, string> = { confirmacion: "Confirmación", guia: "Guía generada", reparto: "En reparto", oficina: "Recoger en oficina", gracias: "Agradecimiento" };
const money = new Intl.NumberFormat("es-CO", { style: "currency", currency: "COP", maximumFractionDigits: 0 });
const card = "rounded-xl border border-slate-200 bg-white p-4 text-sm";
type Order = { number: string; customer: string; phone: string | null; address: string | null; city: string | null; total: number; carrier: string | null; guide: string | null };

async function Content() {
  const db = await createClient();
  const [logs, templates, sent] = await Promise.all([
    db.from("message_logs").select("id, stage, orders(number, customer, phone, address, city, total, carrier, guide)").eq("status", "pendiente").order("created_at", { ascending: false }).limit(100),
    db.from("message_templates").select("company_id, stage, body"),
    db.from("message_logs").select("id", { count: "exact", head: true }).eq("status", "enviado"),
  ]);
  if (logs.error || templates.error) return <p role="alert">No se pudo cargar. Revisa el SQL de mensajes.</p>;
  const body = (stage: string): string => (templates.data.find((t) => t.stage === stage && t.company_id) ?? templates.data.find((t) => t.stage === stage))?.body ?? "";

  return (
    <>
      <p className="text-sm font-bold">{logs.data.length} mensajes pendientes, {sent.count ?? 0} marcados como enviados</p>
      {logs.data.map((log) => {
        const o = log.orders as unknown as Order;
        const values: Record<string, string> = {
          nombre_cliente: o.customer, numero_pedido: o.number, total_pedido: money.format(o.total), telefono: o.phone ?? "",
          direccion: o.address ?? "", ciudad: o.city ?? "", transportadora: o.carrier ?? "", numero_guia: o.guide ?? "",
        };
        const missing: string[] = [];
        const text = body(log.stage).replace(/\{\{(\w+)\}\}/g, (_, key) => values[key] || (missing.push(key), ""));
        const digits = (o.phone ?? "").replace(/\D/g, "");
        const phone = digits.length === 10 ? `57${digits}` : digits;
        return (
          <article key={log.id} className={card}>
            <p className="font-bold">{o.customer} | Pedido {o.number} | {stages[log.stage]}</p>
            <p className="mt-2 whitespace-pre-wrap rounded-lg bg-soft p-3">{text}</p>
            {missing.length || !phone ? (
              <p className="mt-2 font-bold text-red-600">Faltan datos: {missing.join(", ") || "telefono"}</p>
            ) : (
              <div className="mt-3 flex flex-wrap gap-2">
                <a href={`https://wa.me/${phone}?text=${encodeURIComponent(text)}`} target="_blank" rel="noreferrer" className="rounded-lg bg-emerald-700 px-4 py-2 font-bold text-white">Abrir en WhatsApp</a>
                <form action={markSent}>
                  <input type="hidden" name="id" value={log.id} />
                  <button className="rounded-lg border border-slate-300 px-4 py-2 font-bold">Marcar como enviado</button>
                </form>
              </div>
            )}
          </article>
        );
      })}
      <h2 className="pt-4 text-lg font-bold">Plantillas</h2>
      {Object.entries(stages).map(([stage, name]) => (
        <details key={stage} className={card}>
          <summary className="cursor-pointer font-bold">{name}</summary>
          <form action={saveTemplate} className="mt-3 space-y-2">
            <input type="hidden" name="stage" value={stage} />
            <textarea name="body" aria-label={name} required maxLength={1500} rows={7} defaultValue={body(stage)} className="w-full rounded-lg border border-slate-300 bg-white p-3" />
            <button className="rounded-lg bg-brand px-4 py-2 font-bold text-white">Guardar</button>
          </form>
        </details>
      ))}
    </>
  );
}

export default function Page() {
  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <h1 className="text-2xl font-bold">Mensajes a clientes</h1>
      <Suspense fallback={<p>Cargando...</p>}><Content /></Suspense>
    </div>
  );
}
