import { LoggedLink } from "./LoggedLink";
import { buildMessage, stateColors, stateKey, type MessageOrder, type Template } from "./message";

const labels: Record<string, string> = { confirmacion: "Enviar confirmaci\u00f3n", guia: "Enviar gu\u00eda", reparto: "Avisar reparto", oficina: "Avisar recogida", ultimo_aviso: "Enviar \u00faltimo aviso", novedad: "Avisar novedad", guia_cancelada: "Avisar cancelaci\u00f3n", gracias: "Agradecer compra" };

export function SendButton({ order, templates }: { order: MessageOrder; templates: Template[] }) {
  const m = buildMessage(order, templates);
  if (!m) return <span className="text-slate-400">Sin mensaje</span>;
  if (m.missing.length || !m.text) return <span className="text-xs font-bold text-red-600">Faltan datos: {m.missing.join(", ")}</span>;
  return (
    <LoggedLink href={`https://wa.me/${m.phone}?text=${encodeURIComponent(m.text)}`} oid={order.id} step={m.stage} msg={m.text} className={`rounded-md px-3 py-2 font-bold !text-white ${stateColors[stateKey(order)] ?? "!bg-slate-500"}`}>
      {labels[m.stage]}
    </LoggedLink>
  );
}