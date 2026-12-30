import Image from "next/image";
import { Suspense } from "react";
import { createClient } from "@/lib/supabase/server";

const items = [
  ["Dropi", "dropi", "Pedidos, guías y devoluciones.", "El token de tu cuenta (menú Mis Integraciones de Dropi) y confirmar con Dropi que permite consultar pedidos desde RETORNIX."],
  ["Shopify", "shopify", "Pedidos, clientes y productos.", "Una app de desarrollador en Shopify, sus credenciales y aprobación de acceso a datos de clientes."],
  ["Tiendanube", "tiendanube", "Pedidos, productos y clientes.", "Registro como socio de Tiendanube y las credenciales de la app."],
  ["WooCommerce", "woocommerce", "Pedidos de tiendas en WordPress.", "La dirección de la tienda y sus claves de la API."],
  ["Mercado Libre", "mercadolibre", "Ventas del marketplace.", "Una aplicación de desarrollador y la autorización del vendedor."],
  ["WhatsApp Business", "whatsapp", "Avisos sobre cada caso.", "Cuenta de WhatsApp Business Platform verificada y plantillas aprobadas."],
  ["Google Sheets", "sheets", "Intercambio con hojas de cálculo.", "Credenciales de Google Cloud. Mientras tanto, descarga el CSV desde Informes."],
];

async function DropiLoad() {
  const db = await createClient();
  const [all, returned, last] = await Promise.all([
    db.from("orders").select("id", { count: "exact", head: true }),
    db.from("returns").select("id", { count: "exact", head: true }),
    db.from("orders").select("created_at").order("created_at", { ascending: false }).limit(1).maybeSingle(),
  ]);
  if (all.error || returned.error) return <p className="mt-3 text-sm">Sin datos</p>;
  const rows = [
    ["Pedidos en el sistema", String(all.count ?? 0)],
    ["Devoluciones", String(returned.count ?? 0)],
    ["Pedido m\u00e1s reciente", last.data ? new Date(last.data.created_at).toLocaleDateString("es-CO", { timeZone: "America/Bogota" }) : "Ninguno"],
  ];
  return (
    <>
      <dl className="mt-3 space-y-1 text-sm">
        <div className="flex justify-between"><dt>Estado</dt><dd className={`font-bold ${all.count ? "text-emerald-600" : "text-amber-600"}`}>{all.count ? "Activa por archivo" : "Sin archivo cargado"}</dd></div>
        {rows.map(([label, value]) => <div key={label} className="flex justify-between"><dt>{label}</dt><dd className="font-semibold">{value}</dd></div>)}
      </dl>
      <a href="/panel/pedidos/importar" className="mt-4 block rounded-lg bg-brand px-4 py-2 text-center text-sm font-bold text-white">Importar pedidos</a>
    </>
  );
}
export default function Page() {
  return (
    <div className="mx-auto max-w-6xl space-y-5">
      <h1 className="text-xl font-extrabold">Integraciones</h1>
      <p className="text-sm text-slate-500">Ninguna tiene todavía conexión automática.</p>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {items.map(([name, logo, text, needs]) => (
          <article key={name} className="rounded-xl border border-slate-200 bg-white p-5">
            <div className="flex h-16 w-full items-center justify-center rounded-lg bg-[#ffffff] p-2">
              <Image src={`/integrations/${logo}.png`} alt={name} width={160} height={48} className="h-full w-auto object-contain" />
            </div>
            <h2 className="mt-4 font-bold">{name}</h2>
            <p className="text-sm text-slate-500">{text}</p>
            {name === "Dropi" ? <Suspense fallback={<p className="mt-3 text-sm">Cargando...</p>}><DropiLoad /></Suspense> : (
            <dl className="mt-3 space-y-1 text-sm">
              <div className="flex justify-between"><dt>Estado</dt><dd className="font-bold text-amber-600">Sin conexión</dd></div>
              <div className="flex justify-between"><dt>Última sincronización</dt><dd>Nunca</dd></div>
            </dl>
            )}
            
            {name !== "Dropi" && (
            <details className="mt-3 text-sm">
              <summary className="cursor-pointer font-bold text-blue-600">Qué falta para conectarla</summary>
              <p className="mt-2">{needs}</p>
            </details>
            )}
          </article>
        ))}
      </div>
    </div>
  );
}
