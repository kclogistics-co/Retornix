import Image from "next/image";

const logos: Record<string, string> = {
  Shopify: "shopify",
  WooCommerce: "woocommerce",
  "Mercado Libre": "mercadolibre",
  "WhatsApp Business": "whatsapp",
  "Google Sheets": "sheets",
  Dropi: "dropi",
  Tiendanube: "tiendanube",
};

const items = [
  ["Dropi", "Pedidos, guías y devoluciones de tu operación."],
  ["Shopify", "Pedidos, clientes y productos de tu tienda en línea."],
  ["Tiendanube", "Información de ventas y productos de tu tienda."],
  ["WooCommerce", "Pedidos de tiendas creadas con WordPress."],
  ["Mercado Libre", "Ventas realizadas en el marketplace."],
  ["WhatsApp Business", "Comunicación y avisos sobre cada caso."],
  ["Google Sheets", "Intercambio de datos con hojas de cálculo."],
];

export default function Integrations() {
  return (
    <section id="integraciones" className="mx-auto max-w-7xl px-5 py-24">
      <h2 className="max-w-3xl text-3xl font-extrabold tracking-tight sm:text-4xl">Conecta tus canales de venta. Centraliza tu operación.</h2>
      <p className="mt-4 text-muted">Estas integraciones están planificadas. Ninguna está disponible todavía.</p>
      <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {items.map(([name, text]) => (
          <article key={name} className="rounded-2xl border border-navy/10 p-6 transition hover:shadow-xl">
            <div className="mb-5 flex h-16 items-center">
              {logos[name] && <Image src={`/integrations/${logos[name]}.png`} alt={`Logotipo de ${name}`} width={160} height={48} className="h-full w-auto max-w-[160px] object-contain" />}
            </div>
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-extrabold">{name}</h3>
              <span className="rounded-full bg-soft px-3 py-1 text-xs font-bold text-muted">Próximamente</span>
            </div>
            <p className="mt-3 leading-7 text-muted">{text}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
