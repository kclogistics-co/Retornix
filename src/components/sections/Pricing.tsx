import { Check, Minus } from "lucide-react";

const plans = [
  {
    name: "STARTER", price: "$149.000", available: true, ideal: "Ideal para empezar a controlar tus devoluciones",
    text: "Controla tus devoluciones y empieza a recuperar la rentabilidad de tu tienda.", heading: "¿Qué incluye?",
    features: ["Panel de control general", "Gestión de devoluciones", "Registro de pedidos devueltos", "Seguimiento de estados de devolución", "Clasificación por motivos de devolución", "Registro de pérdidas comerciales", "Indicadores básicos de rentabilidad", "Reportes básicos de operaciones", "Historial de movimientos", "Gestión de una tienda online", "Un usuario administrador", "Soporte estándar"],
  },
  {
    name: "GROWTH", price: "$299.000", available: false, ideal: "Ideal para negocios en crecimiento",
    text: "Automatiza tus operaciones, identifica pérdidas y recupera más rentabilidad.", heading: "Todo lo de Starter, más:",
    features: ["Analítica avanzada de devoluciones", "Automatización de procesos", "Gestión avanzada de reclamaciones", "Identificación de patrones de pérdidas", "Análisis de rentabilidad", "Seguimiento de dinero recuperado", "Integraciones adicionales", "Reportes avanzados", "Exportación de información", "Gestión de hasta 3 tiendas", "Hasta 5 usuarios", "Soporte prioritario"],
  },
  {
    name: "BUSINESS", price: "$599.000", available: false, ideal: "Ideal para empresas consolidadas",
    text: "Control empresarial, inteligencia artificial y automatización avanzada para operaciones de gran volumen.", heading: "Todo lo de Growth, más:",
    features: ["Inteligencia artificial avanzada", "Análisis predictivo de devoluciones", "Detección inteligente de pérdidas", "Recomendaciones de recuperación de rentabilidad", "Automatizaciones personalizadas", "Gestión de múltiples tiendas", "API y Webhooks", "Integraciones avanzadas", "Analítica empresarial", "Reportes personalizados", "Gestión avanzada de usuarios y permisos", "Historial completo de operaciones", "Exportación avanzada de datos", "Soporte prioritario avanzado"],
  },
];

const rows: [string, ...string[]][] = [
  ["Precio mensual", "$149.000", "$299.000", "$599.000"],
  ["Tiendas", "1", "3", "10"],
  ["Usuarios", "1", "5", "15"],
  ["Devoluciones al mes", "300", "1.500", "5.000"],
  ["Historial", "90 días", "12 meses", "Ilimitado"],
  ["Analítica avanzada", "", "Sí", "Sí"],
  ["Automatizaciones", "", "Sí", "Avanzadas"],
  ["Inteligencia artificial", "", "", "Sí"],
  ["API y Webhooks", "", "", "Sí"],
  ["Reportes", "Básicos", "Avanzados", "Personalizados"],
];

export default function Pricing() {
  return (
    <section id="planes" className="mx-auto max-w-7xl scroll-mt-20 px-5 py-24">
      <h2 className="text-center text-3xl font-extrabold tracking-tight sm:text-4xl">Planes</h2>

      <div className="mt-10 grid gap-6 lg:grid-cols-3">
        {plans.map((p) => (
          <article key={p.name} className={`flex flex-col rounded-2xl border p-7 shadow-xl ${p.available ? "border-navy bg-navy text-white" : "border-navy/10 bg-white text-navy"}`}>
            <h3 className={`text-sm font-extrabold ${p.available ? "text-teal" : "text-brand"}`}>{p.name}{!p.available && " · Próximamente"}</h3>
            <p className="mt-3 min-h-18 text-sm opacity-80">{p.text}</p>
            <p className="mt-6 text-4xl font-extrabold">{p.price}</p>
            <p className="text-sm opacity-70">COP / mes</p>
            <a href={p.available ? "/registro" : "#contacto"} className="mt-6 block rounded-lg bg-brand px-4 py-3 text-center text-sm font-bold text-white">
              {p.available ? "Comenzar con Starter" : "Quiero saber más"}
            </a>
            <h4 className="mt-8 font-extrabold">{p.heading}</h4>
            <ul className="mt-4 flex-1 space-y-2 text-sm">
              {p.features.map((f) => (
                <li key={f} className="flex gap-2"><Check size={18} className="shrink-0 text-teal" aria-hidden />{f}</li>
              ))}
            </ul>
            <p className="mt-6 text-sm font-bold">{p.ideal}</p>
          </article>
        ))}
      </div>

      <div className="mt-12 overflow-x-auto rounded-2xl border border-navy/10 bg-white">
        <table className="w-full text-sm text-navy">
          <caption className="sr-only">Comparativa de planes</caption>
          <thead className="bg-soft">
            <tr><th className="p-3 text-left">Característica</th>{plans.map((p) => <th key={p.name} className="p-3">{p.name}</th>)}</tr>
          </thead>
          <tbody>
            {rows.map(([name, ...values]) => (
              <tr key={name} className="border-t border-navy/10">
                <th className="p-3 text-left font-semibold">{name}</th>
                {values.map((v, i) => <td key={i} className="p-3 text-center">{v || <Minus size={16} className="mx-auto text-muted" aria-label="No incluido" />}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
