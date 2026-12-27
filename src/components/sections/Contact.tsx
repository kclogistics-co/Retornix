import { legalReady } from "@/config/legal";
import DemoForm from "./DemoForm";

export default function Contact() {
  const ready = legalReady && !!process.env.SUPABASE_URL && !!process.env.SUPABASE_SECRET_KEY;
  return (
    <section id="contacto" className="bg-navy py-24 text-white">
      <div className="mx-auto grid max-w-6xl gap-12 px-5 lg:grid-cols-2">
        <div>
          <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">Tu rentabilidad merece una mejor estrategia.</h2>
          <p className="mt-5 leading-8 text-white/70">Empieza a transformar la manera en que gestionas las devoluciones, identificas pérdidas y controlas tu operación comercial.</p>
        </div>
        {ready ? <DemoForm /> : <p className="rounded-2xl border border-white/15 p-8 font-bold">El formulario de demostración estará disponible pronto.</p>}
      </div>
    </section>
  );
}
