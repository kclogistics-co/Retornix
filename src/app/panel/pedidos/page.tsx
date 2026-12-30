import Link from "next/link";
import { Suspense } from "react";
import { createClient } from "@/lib/supabase/server";
import { updateStatus } from "./actions";
import { CompanyForm } from "./Forms";
import { NewOrder } from "./NewOrder";
import { statuses } from "./statuses";

type Search = Promise<{ q?: string; estado?: string }>;
const money = new Intl.NumberFormat("es-CO", { style: "currency", currency: "COP", maximumFractionDigits: 0 });
const date = new Intl.DateTimeFormat("es-CO", { timeZone: "America/Bogota" });
const control = "rounded-md border border-slate-300 bg-white px-3 py-2 text-sm";
const options = Object.entries(statuses).map(([value, text]) => <option key={value} value={value}>{text}</option>);

async function Orders({ searchParams }: { searchParams: Search }) {
  const { q = "", estado = "" } = await searchParams;
  const db = await createClient();
  const { data: member, error: memberError } = await db.from("company_members").select("company_id").limit(1).maybeSingle();
  if (memberError) return <p role="alert">No se pudo consultar tu empresa.</p>;
  if (!member) return <CompanyForm />;

  let query = db.from("orders").select("*").order("created_at", { ascending: false }).limit(100);
  const term = q.replace(/[^\p{L}\p{N} -]/gu, "").trim();
  if (term) query = query.or(`number.ilike.%${term}%,customer.ilike.%${term}%,phone.ilike.%${term}%,guide.ilike.%${term}%`);
  if (Object.hasOwn(statuses, estado)) query = query.eq("status", estado);
  const { data: orders, error } = await query;

  return (
    <div className="space-y-4">
      <NewOrder />
      <form className="flex flex-wrap gap-2">
        <input name="q" defaultValue={q} placeholder="Buscar por número, nombre o celular" aria-label="Buscar pedidos" className={`${control} min-w-72`} />
        <select name="estado" defaultValue={estado} aria-label="Estado" className={control}>
          <option value="">Todos los estados</option>
          {options}
        </select>
        <button className={control}>Filtrar</button>
      </form>
      {error ? <p role="alert">No se pudieron cargar los pedidos. Revisa que hayas ejecutado el SQL de sincronización.</p> : !orders?.length ? <p className="text-sm text-slate-600">No hay pedidos para mostrar.</p> : (
        <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white">
          <table className="w-full text-left text-sm">
            <thead className="bg-soft">
              <tr>{["Gu\u00eda", "Cliente", "Celular", "Ciudad", "Direcci\u00f3n", "Producto", "Valor", "Costo env\u00edo", "Estado", ""].map((h) => <th key={h} className="whitespace-nowrap p-3">{h}</th>)}</tr>
            </thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o.id} className="border-t border-slate-200 align-top">
                  <td className="whitespace-nowrap p-3 font-semibold">{o.guide || "Sin gu\u00eda"}<span className="block text-xs font-normal">Pedido {o.number}</span><span className="block text-xs font-normal">{date.format(new Date(o.created_at))}</span></td>
                  <td className="min-w-40 p-3">{o.customer}</td>
                  <td className="whitespace-nowrap p-3">{o.phone}</td>
                  <td className="p-3">{o.city}</td>
                  <td className="min-w-52 p-3">{o.address}</td>
                  <td className="min-w-32 p-3">{o.product}<span className="block text-xs">{o.carrier}</span></td>
                  <td className="whitespace-nowrap p-3">{money.format(o.total)}</td>
                  <td className="whitespace-nowrap p-3">{money.format(o.shipping_cost ?? 0)}</td>
                  <td className="p-3">
                    <form action={updateStatus} className="flex gap-2">
                      <input type="hidden" name="id" value={o.id} />
                      <select key={o.status} name="status" defaultValue={o.status} aria-label={`Estado de ${o.number}`} className={control}>{options}</select>
                      <button className={control}>Guardar</button>
                    </form>
                  </td>
                  <td className="p-3"><Link href={`/panel/confirmacion?pedido=${o.id}`} className="whitespace-nowrap rounded-md bg-emerald-800 px-3 py-2 font-bold text-white">Confirmar pedido</Link></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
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
