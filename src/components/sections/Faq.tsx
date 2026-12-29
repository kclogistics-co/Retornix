const faqs = [
  ["¿Qué es RETORNIX?", "Es una plataforma en desarrollo para gestionar devoluciones, reclamaciones y pérdidas comerciales."],
  ["¿Para qué tipo de empresas está diseñado?", "Para tiendas en línea, distribuidores, empresas de logística y comercios con pago contraentrega."],
  ["¿Cómo ayuda RETORNIX a reducir las pérdidas comerciales?", "Busca mostrar cuánto cuestan las devoluciones y por qué ocurren, para que tu equipo pueda actuar. No garantiza un resultado económico."],
  ["¿Puedo conectar mi tienda Shopify?", "Todavía no. La integración está planificada."],
  ["¿Es posible integrar Tiendanube?", "Todavía no. La integración está planificada."],
  ["¿Puedo gestionar devoluciones y reclamaciones?", "Son módulos previstos de la plataforma y aún están en desarrollo."],
  ["¿Puedo controlar los pedidos no entregados?", "El seguimiento de entregas fallidas está previsto en el módulo de gestión logística."],
  ["¿Puedo conocer cuánto dinero pierde mi empresa?", "El objetivo es calcularlo a partir de los costos que registres. La precisión dependerá de que la información esté completa."],
  ["¿RETORNIX permite trabajar con varios usuarios?", "Está previsto que cada empresa tenga usuarios con distintos roles y permisos."],
  ["¿Cómo puedo solicitar una demostración?", "El formulario de solicitud estará disponible próximamente."],
  ["¿Qué planes ofrece RETORNIX?", "Starter cuesta $149.000 COP al mes. Growth ($299.000) y Business ($599.000) estarán disponibles próximamente."],
  ["¿Mis datos empresariales están protegidos?", "La arquitectura contempla separar los datos de cada empresa y controlar el acceso. Se deberá verificar antes del lanzamiento."],
];

export default function Faq() {
  return (
    <section id="preguntas" className="mx-auto max-w-3xl px-5 py-24">
      <h2 className="text-center text-3xl font-extrabold tracking-tight sm:text-4xl">Preguntas frecuentes</h2>
      <div className="mt-10 divide-y divide-navy/10 border-y border-navy/10">
        {faqs.map(([q, a]) => (
          <details key={q} className="group py-5">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-bold">
              {q}<span aria-hidden className="text-2xl text-brand transition group-open:rotate-45">+</span>
            </summary>
            <p className="mt-3 leading-7 text-muted">{a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
