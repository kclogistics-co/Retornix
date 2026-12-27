import { Plug, Database, SearchCheck, Target } from "lucide-react";

const steps = [
  { icon: Plug, title: "Conecta tus canales comerciales" },
  { icon: Database, title: "Centraliza la información" },
  { icon: SearchCheck, title: "Identifica pérdidas y oportunidades" },
  { icon: Target, title: "Mejora tus decisiones operativas y financieras" },
];

export default function HowItWorks() {
  return (
    <section id="como-funciona" className="bg-soft py-24">
      <div className="mx-auto max-w-7xl px-5">
        <h2 className="max-w-3xl text-3xl font-extrabold tracking-tight sm:text-4xl">De la información dispersa a decisiones inteligentes.</h2>
        <ol className="mt-14 grid gap-10 md:grid-cols-4">
          {steps.map(({ icon: Icon, title }, i) => (
            <li key={title} className="relative border-t-2 border-brand/20 pt-8">
              <span className="absolute -top-6 grid size-12 place-items-center rounded-full bg-navy text-teal"><Icon size={21} /></span>
              <p className="mt-2 text-sm font-bold text-brand">Paso {i + 1}</p>
              <h3 className="mt-2 text-lg font-extrabold">{title}</h3>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
