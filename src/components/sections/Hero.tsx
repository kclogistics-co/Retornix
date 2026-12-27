import { ArrowRight, TrendingUp } from "lucide-react";

const kpis = [["Devoluciones", "24"], ["Pérdida registrada", "$ 1,8 M"], ["Recuperado", "$ 640 mil"]];
const bars = [38, 62, 48, 80, 56, 92];

export default function Hero() {
  return (
    <section id="inicio" className="relative overflow-hidden bg-navy text-white">
      <div className="absolute -top-40 right-0 size-[520px] rounded-full bg-brand/30 blur-3xl" />
      <div className="relative mx-auto grid max-w-7xl items-center gap-14 px-5 py-16 lg:grid-cols-2 lg:py-20">
        <div>
          <p className="text-sm font-bold text-teal">Detecta pérdidas. Recupera rentabilidad.</p>
          <h1 className="mt-5 text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl lg:text-[2.75rem]">
            Transforma tus pérdidas comerciales en oportunidades de rentabilidad.
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-8 text-white/70">
            Centraliza tus devoluciones, reclamaciones y operaciones logísticas en una plataforma inteligente diseñada para ayudarte a identificar pérdidas, recuperar valor y tomar mejores decisiones.
          </p>
          <a href="#problema" className="mt-9 inline-flex items-center gap-2 rounded-lg bg-brand px-6 py-3.5 font-bold transition hover:bg-teal hover:text-navy">
            Conocer la plataforma <ArrowRight size={18} />
          </a>
        </div>
        <div className="rounded-2xl border border-white/10 bg-white/5 p-5 shadow-2xl backdrop-blur">
          <div className="flex items-center justify-between text-sm">
            <b>Resumen financiero</b>
            <span className="rounded-full bg-teal/15 px-3 py-1 text-xs font-bold text-teal">Datos demostrativos</span>
          </div>
          <div className="mt-5 grid gap-3 sm:grid-cols-3">
            {kpis.map(([label, value]) => (
              <div key={label} className="rounded-xl bg-white p-4 text-navy">
                <p className="text-xs text-muted">{label}</p>
                <p className="mt-1 text-xl font-extrabold">{value}</p>
              </div>
            ))}
          </div>
          <div className="mt-3 rounded-xl bg-white p-5 text-navy">
            <p className="flex items-center gap-2 text-sm font-bold"><TrendingUp size={17} className="text-brand" /> Evolución de la recuperación</p>
            <div className="mt-5 flex h-36 items-end gap-3">
              {bars.map((h, i) => <div key={i} style={{ height: `${h}%` }} className="flex-1 rounded-t bg-gradient-to-t from-brand to-teal" />)}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
