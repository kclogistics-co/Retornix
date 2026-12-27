import { RotateCcw, Truck, FileWarning, Unplug } from "lucide-react";

const problems = [
  { icon: RotateCcw, title: "Devoluciones sin control", text: "Sin un registro único es difícil saber qué vuelve, por qué y cuánto cuesta." },
  { icon: Truck, title: "Costos logísticos inesperados", text: "Los fletes de ida y regreso reducen el margen sin que se noten a tiempo." },
  { icon: FileWarning, title: "Reclamaciones desorganizadas", text: "Las evidencias dispersas y los plazos olvidados dificultan recuperar el dinero." },
  { icon: Unplug, title: "Información dispersa", text: "Chats, hojas de cálculo y plataformas separadas impiden ver el panorama." },
];

export default function Problem() {
  return (
    <section id="problema" className="mx-auto max-w-7xl px-5 py-24">
      <h2 className="max-w-3xl text-3xl font-extrabold tracking-tight sm:text-4xl">
        Las pérdidas comerciales no siempre son visibles. Pero sí afectan tus resultados.
      </h2>
      <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {problems.map(({ icon: Icon, title, text }) => (
          <article key={title} className="rounded-2xl border border-navy/10 p-6 transition hover:-translate-y-1 hover:shadow-xl">
            <span className="grid size-12 place-items-center rounded-xl bg-navy text-teal"><Icon size={22} /></span>
            <h3 className="mt-6 text-lg font-extrabold">{title}</h3>
            <p className="mt-2 leading-7 text-muted">{text}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
