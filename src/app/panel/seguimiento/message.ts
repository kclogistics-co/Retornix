import { carrierStates } from "../pedidos/statuses";

export const defaults: Record<string, string> = {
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
export const trackingUrl = (carrier: string | null) => {
  const name = (carrier ?? "").toUpperCase().normalize("NFD").replace(/[^A-Z]/g, "");
  return tracking.find(([key]) => (name === "KC" ? "KCLOGISTICS" : name).includes(key))?.[1] ?? "";
};
export const withTracking = ["guia", "reparto", "oficina", "ultimo_aviso", "novedad"];
export type MessageOrder = { id: string; number: string; customer: string; phone: string | null; address: string | null; city: string | null; total: number; carrier: string | null; guide: string | null; status: string; carrier_state: string | null };
export type Template = { company_id: string | null; stage: string; body: string };

export const stateColors: Record<string, string> = {
  pendiente: "!bg-amber-500", confirmado: "!bg-sky-600", GUIA_GENERADA: "!bg-indigo-600", en_camino: "!bg-blue-600",
  "EN REPARTO": "!bg-cyan-700", "RECLAME EN OFICINA": "!bg-purple-600", "ULTIMO AVISO": "!bg-fuchsia-700",
  NOVEDAD: "!bg-orange-500", no_entregado: "!bg-orange-700", entregado: "!bg-emerald-500", devuelto: "!bg-red-500",
  GUIA_ANULADA: "!bg-rose-800", cancelado: "!bg-slate-500",
};
const stageByState: Record<string, string> = {
  pendiente: "confirmacion", confirmado: "confirmacion", GUIA_GENERADA: "guia", en_camino: "guia", "EN REPARTO": "reparto",
  "RECLAME EN OFICINA": "oficina", "ULTIMO AVISO": "ultimo_aviso", NOVEDAD: "novedad", no_entregado: "novedad",
  GUIA_ANULADA: "guia_cancelada", entregado: "gracias",
};
const pesos = new Intl.NumberFormat("es-CO", { style: "currency", currency: "COP", maximumFractionDigits: 0 });

export const stateKey = (o: { status: string; carrier_state: string | null }) =>
  o.carrier_state && carrierStates[o.carrier_state]?.[1] === o.status ? o.carrier_state : o.status;

export function buildMessage(o: MessageOrder, templates: Template[]) {
  let stage = stageByState[stateKey(o)];
  if (stage === "confirmacion" && o.guide) stage = "guia";
  if (!stage) return null;
  const body = (templates.find((t) => t.stage === stage && t.company_id) ?? templates.find((t) => t.stage === stage))?.body ?? defaults[stage] ?? "";
  const url = trackingUrl(o.carrier);
  const values: Record<string, string> = {
    nombre_cliente: o.customer, numero_pedido: o.number, total_pedido: pesos.format(o.total), telefono: o.phone ?? "",
    direccion: o.address ?? "", ciudad: o.city ?? "", transportadora: o.carrier ?? "", numero_guia: o.guide ?? "", link_rastreo: url,
  };
  const missing: string[] = [];
  let text = body.replace(/\{\{(\w+)\}\}/g, (_, key) => values[key] || (missing.push(key), ""));
  if (url && o.guide && withTracking.includes(stage) && !text.includes(url)) text += `\n\nRastrea tu env\u00edo aqu\u00ed: ${url}\nTu n\u00famero de gu\u00eda: ${o.guide}`;
  const digits = (o.phone ?? "").replace(/\D/g, "");
  if (!digits) missing.push("telefono");
  return { stage, text, missing, phone: digits.length === 10 ? `57${digits}` : digits };
}