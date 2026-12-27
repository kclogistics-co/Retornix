import { Check } from "lucide-react";

const benefits = ["Visibilidad de pérdidas", "Control de operaciones", "Información centralizada", "Análisis financiero", "Seguimiento de devoluciones", "Toma de decisiones basada en datos"];

export default function Benefits() {
  return (
    <section className="bg-navy py-24 text-white">
      <div className="mx-auto max-w-7xl px-5">
        <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">Más control. Mayor visibilidad. Mejores decisiones.</h2>
        <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {benefits.map((b) => (
            <li key={b} className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/5 p-5 font-bold"><Check className="text-teal" size={20} />{b}</li>
          ))}
        </ul>
      </div>
    </section>
  );
}
