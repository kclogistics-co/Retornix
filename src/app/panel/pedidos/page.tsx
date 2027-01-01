import Link from "next/link";
import { Suspense } from "react";
import { PageSize } from "../../../components/app/PageSize";
import { pageSize } from "../../../components/app/sizes";
import { createClient } from "@/lib/supabase/server";
import { updateStatus } from "./actions";
import { CompanyForm } from "./Forms";
import { TableScroll } from "./TableScroll";
import { StatusFilter } from "./StatusFilter";
import { SendButton } from "../seguimiento/SendButton";
import { stateColors, stateKey } from "../seguimiento/message";
import { SearchInput } from "../../../components/app/SearchInput";
import { NewOrder } from "./NewOrder";
import { carrierStates, statuses } from "./statuses";

type Search = Promise<{ q?: string; estado?: string }>;
const money = new Intl.NumberFormat("es-CO", { style: "currency", currency: "COP", maximumFractionDigits: 0 });
const date = new Intl.DateTimeFormat("es-CO", { timeZone: "America/Bogota" });
const control = "rounded-md border border-slate-300 bg-white px-3 py-2 text-sm";
const colors: Record<string, string> = {
  pendiente: "!bg-amber-500", confirmado: "!bg-sky-600", en_camino: "!bg-blue-600", entregado: "!bg-emerald-500",
  no_entregado: "!bg-orange-500", devuelto: "!bg-red-500", cancelado: "!bg-slate-500",
};
const options = Object.entries(statuses).map(([value, text]) => <option key={value} value={value}>{text}</option>);

const extra = Object.entries(carrierStates).map(([value, [text]]) => <option key={value} value={value}>{text}</option>);

async function Orders({ searchParams }: { searchParams: Search }) {
  const { q = "", estado = "" } = await searchParams;
  const size = pageSize(((await searchParams) as { n?: string }).n);
  const db = await createClient();
  const { data: member, error: memberError } = await db.from("company_members").select("company_id").limit(1).maybeSingle();
  if (memberError) return <p role="alert">No se pudo consultar tu empresa.</p>;
  if (!member) return <CompanyForm />;

  let query = db.from("orders").select("*").order("created_at", { ascending: false }).limit(size);
  const term = q.replace(/[^\p{L}\p{N} -]/gu, "").trim();
  if (term) query = query.or(`number.ilike.%${term}%,customer.ilike.${term}%,customer.ilike.% ${term}%,phone.ilike.%${term}%,guide.ilike.%${term}%`);
  if (Object.hasOwn(statuses, estado)) query = query.eq("status", estado);
  const { data: orders, error } = await query;
  const templates = (await db.from("message_templates").select("company_id, stage, body")).data ?? [];
  const totals = await Promise.all(["", ...Object.keys(statuses)].map(async (status) => {
    const base = db.from("orders").select("id", { count: "exact", head: true });
    return (await (status ? base.eq("status", status) : base)).count ?? 0;
  }));

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {["Pedidos en el sistema", ...Object.values(statuses)].map((title, i) => (
          <div key={title} className="rounded-xl border border-slate-200 bg-white p-4">
            <p className="text-sm text-slate-500">{title}</p>
            <p className="text-2xl font-bold">{totals[i]}</p>
          </div>
        ))}
      </div>
      <p className="text-sm text-slate-500">Mostrando {orders?.length ?? 0} de {totals[0]} pedidos</p>
      <NewOrder />
      <form className="flex flex-wrap gap-2">
        <SearchInput placeholder="Buscar por nombre, celular o gu&iacute;a" className={`${control} min-w-72`} />
        <input type="hidden" name="n" value={size} />
        <StatusFilter value={estado} className={control}>
          <option value="">Todos los estados</option>
          {options}
        </StatusFilter>
        <button className={control}>Filtrar</button>
      </form>
      {error ? <p role="alert">No se pudieron cargar los pedidos. Revisa que hayas ejecutado el SQL de sincronización.</p> : !orders?.length ? <p className="text-sm text-slate-600">No hay pedidos para mostrar.</p> : (
        <TableScroll>
          <table className="w-full text-left text-sm">
            <thead className="bg-soft text-xs uppercase text-slate-500">
              <tr>{["Gu\u00eda", "Pedido", "Fecha", "Cliente", "Celular", "Ciudad", "Direcci\u00f3n", "Producto", "Transportadora", "Valor", "Costo env\u00edo", "Estado", "Acci\u00f3n"].map((h) => <th key={h} className="whitespace-nowrap px-4 py-3">{h}</th>)}</tr>
            </thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o.id} className="whitespace-nowrap border-t border-slate-200 [&>td]:px-4 [&>td]:py-3">
                  <td className="font-semibold">{o.guide || "Sin gu\u00eda"}</td>
                  <td>{o.number}</td>
                  <td>{date.format(new Date(o.created_at))}</td>
                  <td className="font-semibold">{o.customer}</td>
                  <td>{o.phone}</td>
                  <td>{o.city}</td>
                  <td>{o.address}</td>
                  <td>{o.product === "Pedido Dropi" ? "Sin detalle" : o.product}</td>
                  <td>{o.carrier}</td>
                  <td>{money.format(o.total)}</td>
                  <td>{money.format(o.shipping_cost ?? 0)}</td>
                  <td>
                    <form action={updateStatus} className="flex gap-2">
                      <input type="hidden" name="id" value={o.id} />
                      <select key={`${o.status}-${o.carrier_state}`} name="status" defaultValue={carrierStates[o.carrier_state]?.[1] === o.status ? o.carrier_state : o.status} aria-label={`Estado de ${o.number}`} className={`cursor-pointer rounded-full border-0 px-3 py-1.5 text-xs font-bold uppercase !text-white [&>option]:bg-white [&>option]:text-slate-900 ${stateColors[stateKey(o)] ?? "!bg-slate-500"}`}>{options}<optgroup label="Transportadora" className="bg-white text-slate-900">{extra}</optgroup></select>
                      <button className={control}>Guardar</button>
                    </form>
                  </td>
                  <td><SendButton order={o} templates={templates} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </TableScroll>
      )}
      <PageSize value={size} />
    </div>
  );
}

export default function Page({ searchParams }: { searchParams: Search }) {
  return (
    <div className="mx-auto max-w-[96rem] space-y-5">
      <h1 className="text-2xl font-bold">Pedidos</h1>
      <Suspense fallback={<p>Cargando pedidos...</p>}>
        <Orders searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
