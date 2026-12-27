import { PackageSearch, RotateCcw, Files, ChartNoAxesCombined, Truck, Workflow } from "lucide-react";

const modules = [
  { icon: PackageSearch, title: "Gestión inteligente de pedidos", text: "Reúne cada pedido con su cliente, producto y estado de entrega.", gain: "Menos tiempo buscando información." },
  { icon: RotateCcw, title: "Control de devoluciones", text: "Registra motivo, valor, responsable e historial de cada caso.", gain: "Sabes qué vuelve y por qué." },
  { icon: Files, title: "Reclamaciones y evidencias", text: "Organiza fotografías, documentos, estados y soluciones.", gain: "Reclamos mejor sustentados." },
  { icon: ChartNoAxesCombined, title: "Inteligencia financiera", text: "Compara costos, pérdidas y valores recuperados.", gain: "Decisiones basadas en tu margen." },
  { icon: Truck, title: "Gestión logística", text: "Sigue guías, entregas fallidas y costos por transportadora.", gain: "Detectas dónde falla la entrega." },
  { icon: Workflow, title: "Automatizaciones empresariales", text: "Define alertas y asignación de responsables.", gain: "Menos casos olvidados." },
];

export default function Solution() {
  return (
    <section id="soluciones" className="bg-soft py-24">
      <div className="mx-auto max-w-7xl px-5">
        <p className="text-sm font-bold text-brand">Módulos previstos · en desarrollo</p>
        <h2 className="mt-3 max-w-3xl text-3xl font-extrabold tracking-tight sm:text-4xl">Todo lo que necesitas para proteger la rentabilidad de tu operación.</h2>
        <div className="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {modules.map(({ icon: Icon, title, text, gain }) => (
            <article key={title} className="rounded-2xl border border-navy/10 bg-white p-6 transition hover:border-brand/40 hover:shadow-xl">
              <Icon className="text-brand" size={26} />
              <h3 className="mt-5 text-lg font-extrabold">{title}</h3>
              <p className="mt-2 leading-7 text-muted">{text}</p>
              <p className="mt-5 border-t border-navy/10 pt-4 text-sm font-bold">{gain}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
