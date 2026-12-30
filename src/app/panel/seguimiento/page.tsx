import Link from "next/link";
import { Suspense } from "react";
import { CheckCheck, Ban, BellRing, CircleAlert, CircleCheck, Clock, Heart, MessageCircle, PackageCheck, Store, TriangleAlert, Truck, type LucideIcon } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { markSent, saveTemplate } from "./actions";

const stages: Record<string, [name: string, icon: LucideIcon]> = {
  confirmacion: ["Confirmación", CircleCheck], guia: ["Guía generada", PackageCheck], reparto: ["En reparto", Truck],
  oficina: ["Reclamar en oficina", Store], ultimo_aviso: ["Último aviso", BellRing], novedad: ["Novedad", CircleAlert],
  guia_cancelada: ["Guía cancelada", Ban], gracias: ["Agradecimiento", Heart],
};
const defaults: Record<string, string> = {
  ultimo_aviso: "Hola {{nombre_cliente}}, último aviso: tu pedido {{numero_pedido}} sigue en la oficina de {{transportadora}}.\n\nGuía: {{numero_guia}}\nTotal a pagar: {{total_pedido}}\n\nRecógelo pronto para evitar que sea devuelto.",
  novedad: "Hola {{nombre_cliente}}, tu pedido {{numero_pedido}} presenta una novedad en la entrega.\n\nGuía: {{numero_guia}}\nDirección: {{direccion}}, {{ciudad}}\n\n¿Nos confirmas tus datos para volver a intentarlo?",
  guia_cancelada: "Hola {{nombre_cliente}}, la guía de tu pedido {{numero_pedido}} fue cancelada.\n\nEscríbenos para confirmar si deseas que lo despachemos de nuevo.",
};
// Paginas oficiales de rastreo. El cliente escribe alli su numero de guia.
const tracking = [
  ["INTERRAPIDISIMO", "https://siguetuenvio.interrapidisimo.com/"],
  ["ENVIA", "https://envia.co/rastreo"],
  ["COORDINADORA", "https://coordinadora.com/"],
  ["SERVIENTREGA", "https://www.servientrega.com/wps/portal/rastreo-envio"],
  ["TCC", "https://tcc.com.co/rastreo/"],
  ["VELOCES", "https://tracking.veloces.app/"],
  ["KCLOGISTICS", "https://kclogistics-co-git-main-kc-logistics1.vercel.app/"],
];
const trackingUrl = (carrier: string | null) => {
  const name = (carrier ?? "").toUpperCase().normalize("NFD").replace(/[^A-Z]/g, "");
  return tracking.find(([key]) => (name === "KC" ? "KCLOGISTICS" : name).includes(key))?.[1] ?? "";
};
const withTracking = ["guia", "reparto", "oficina", "ultimo_aviso", "novedad"];
const money = new Intl.NumberFormat("es-CO", { style: "currency", currency: "COP", maximumFractionDigits: 0 });
const card = "rounded-2xl border border-slate-200 bg-white shadow-sm";
type Order = { number: string; customer: string; phone: string | null; address: string | null; city: string | null; total: number; carrier: string | null; guide: string | null };
type Search = Promise<{ etapa?: string }>;

async function Content({ searchParams }: { searchParams: Search }) {
  const { etapa = "" } = await searchParams;
  const db = await createClient();
  const [logs, templates, sent] = await Promise.all([
    db.from("message_logs").select("id, stage, orders(number, customer, phone, address, city, total, carrier, guide)").eq("status", "pendiente").order("created_at", { ascending: false }).limit(100),
    db.from("message_templates").select("company_id, stage, body"),
    db.from("message_logs").select("id", { count: "exact", head: true }).eq("status", "enviado"),
  ]);
  if (logs.error || templates.error) return <p role="alert">No se pudo cargar. Revisa el SQL de mensajes.</p>;
  const body = (stage: string): string => (templates.data.find((t) => t.stage === stage && t.company_id) ?? templates.data.find((t) => t.stage === stage))?.body ?? defaults[stage] ?? "";

  const messages = logs.data.map((log) => {
    const o = log.orders as unknown as Order;
    const values: Record<string, string> = {
      nombre_cliente: o.customer, numero_pedido: o.number, total_pedido: money.format(o.total), telefono: o.phone ?? "",
      direccion: o.address ?? "", ciudad: o.city ?? "", transportadora: o.carrier ?? "", numero_guia: o.guide ?? "",
      link_rastreo: trackingUrl(o.carrier),
    };
    const missing: string[] = [];
    let text: string = body(log.stage).replace(/\{\{(\w+)\}\}/g, (_, key) => values[key] || (missing.push(key), ""));
    const url = trackingUrl(o.carrier);
    if (url && o.guide && withTracking.includes(log.stage) && !text.includes(url)) {
      text += `\n\nRastrea tu envío aquí: ${url}\nTu número de guía: ${o.guide}`;
    }
    const digits = (o.phone ?? "").replace(/\D/g, "");
    const phone = digits.length === 10 ? `57${digits}` : digits;
    if (!phone) missing.push("telefono");
    return { id: log.id, stage: log.stage as string, o, text, phone, missing: [...new Set(missing)] };
  });
  const shown = messages.filter((m) => !etapa || m.stage === etapa);
  const stats: [string, number, LucideIcon, string][] = [
    ["Pendientes por enviar", messages.length, Clock, "bg-brand/10 text-brand"],
    ["Enviados", sent.count ?? 0, CheckCheck, "bg-emerald-50 text-emerald-700"],
    ["Con datos incompletos", messages.filter((m) => m.missing.length).length, TriangleAlert, "bg-amber-50 text-amber-700"],
  ];
  const tabs = [["", "Todos", messages.length] as const, ...Object.entries(stages).map(([key, [name]]) => [key, name, messages.filter((m) => m.stage === key).length] as const)];

  return (
    <>
      <dl className="grid gap-4 sm:grid-cols-3">
        {stats.map(([label, value, Icon, color]) => (
          <div key={label} className={`flex items-center gap-4 p-5 ${card}`}>
            <span className={`grid size-12 place-items-center rounded-xl ${color}`}><Icon size={22} aria-hidden /></span>
            <div>
              <dt className="text-sm text-slate-500">{label}</dt>
              <dd className="text-2xl font-extrabold">{value}</dd>
            </div>
          </div>
        ))}
      </dl>

      <nav aria-label="Etapas" className="flex gap-2 overflow-x-auto pb-1">
        {tabs.map(([key, name, count]) => (
          <Link key={key} href={key ? `?etapa=${key}` : "/panel/seguimiento"} aria-current={etapa === key ? "page" : undefined} className={`whitespace-nowrap rounded-full border px-4 py-2 text-sm font-bold ${etapa === key ? "border-navy bg-navy text-white" : "border-slate-200 bg-white text-slate-600"}`}>
            {name} <span className="ml-1 opacity-70">{count}</span>
          </Link>
        ))}
      </nav>

      {!shown.length && (
        <div className={`p-10 text-center ${card}`}>
          <MessageCircle size={36} className="mx-auto text-teal" aria-hidden />
          <p className="mt-3 font-bold">No hay mensajes pendientes</p>
          <p className="text-sm text-slate-500">Aparecerán cuando cambie el estado de un pedido reciente.</p>
        </div>
      )}

      <div className="grid gap-4 xl:grid-cols-2">
        {shown.map(({ id, stage, o, text, phone, missing }) => {
          const [name, Icon] = stages[stage] ?? [stage, MessageCircle];
          const details = [["Guía", o.guide], ["Transportadora", o.carrier], ["Ciudad", o.city], ["Valor", money.format(o.total)]];
          return (
            <article key={id} className={`flex flex-col overflow-hidden ${card}`}>
              <div className="flex items-center gap-3 p-5">
                <span className="grid size-11 shrink-0 place-items-center rounded-full bg-gradient-to-br from-brand to-teal font-extrabold text-white">{o.customer.trim().charAt(0).toUpperCase()}</span>
                <div className="min-w-0 flex-1">
                  <h2 className="truncate font-extrabold">{o.customer}</h2>
                  <p className="text-sm text-slate-500">Pedido {o.number}</p>
                </div>
                <span className="flex items-center gap-1.5 rounded-full bg-teal/10 px-3 py-1 text-xs font-bold text-navy"><Icon size={14} aria-hidden />{name}</span>
              </div>
              <dl className="grid grid-cols-2 gap-3 border-y border-slate-100 px-5 py-3 text-sm">
                {details.map(([label, value]) => (
                  <div key={label}><dt className="text-xs text-slate-500">{label}</dt><dd className="font-semibold">{value || "Sin dato"}</dd></div>
                ))}
              </dl>
              <div className="flex-1 bg-soft p-5">
                <p className="whitespace-pre-wrap rounded-2xl rounded-tl-sm border border-emerald-100 bg-emerald-50 p-4 text-sm text-slate-800">{text}</p>
              </div>
              <div className="flex flex-wrap items-center gap-2 p-4">
                {missing.length ? (
                  <p className="text-sm font-bold text-red-600">Faltan datos: {missing.join(", ").replaceAll("_", " ")}</p>
                ) : (
                  <>
                    <a href={`https://wa.me/${phone}?text=${encodeURIComponent(text)}`} target="_blank" rel="noreferrer" className="flex items-center gap-2 rounded-lg bg-emerald-700 px-4 py-2.5 text-sm font-bold text-white hover:bg-emerald-800"><MessageCircle size={16} aria-hidden />Abrir en WhatsApp</a>
                    <form action={markSent}>
                      <input type="hidden" name="id" value={id} />
                      <button className="flex items-center gap-2 rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-bold hover:bg-slate-50"><CheckCheck size={16} aria-hidden />Marcar como enviado</button>
                    </form>
                  </>
                )}
              </div>
            </article>
          );
        })}
      </div>

      <section className="space-y-3 pt-4">
        <h2 className="text-lg font-extrabold">Plantillas de mensaje</h2>
        <p className="text-sm text-slate-500">Lo que está entre llaves se reemplaza con los datos de cada pedido.</p>
        {Object.entries(stages).map(([stage, [name, Icon]]) => (
          <details key={stage} className={`p-4 text-sm ${card}`}>
            <summary className="flex cursor-pointer items-center gap-3 font-bold"><Icon size={18} className="text-brand" aria-hidden />{name}</summary>
            <form action={saveTemplate} className="mt-4 space-y-3">
              <input type="hidden" name="stage" value={stage} />
              <textarea name="body" aria-label={name} required maxLength={1500} rows={7} defaultValue={body(stage)} className="w-full rounded-xl border border-slate-300 bg-white p-3" />
              <button className="rounded-lg bg-brand px-5 py-2.5 font-bold text-white">Guardar plantilla</button>
            </form>
          </details>
        ))}
      </section>
    </>
  );
}

export default function Page({ searchParams }: { searchParams: Search }) {
  return (
    <div className="mx-auto max-w-6xl space-y-5 pb-24">
      <header className="rounded-2xl bg-navy p-6 text-white sm:p-8">
        <p className="text-sm font-bold text-teal">WhatsApp</p>
        <h1 className="mt-1 text-2xl font-extrabold sm:text-3xl">Seguimiento de pedidos</h1>
        <p className="mt-2 text-sm text-white/75">Mensajes listos para informar a cada cliente según el estado de su pedido.</p>
      </header>
      <Suspense fallback={<p>Cargando mensajes...</p>}><Content searchParams={searchParams} /></Suspense>
    </div>
  );
}
