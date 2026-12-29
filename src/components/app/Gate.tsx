"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

const growth = ["reclamaciones", "automatizaciones", "integraciones"];
const business = ["ia", "inteligencia", "inteligencia-artificial"];
const plans = [
  ["Starter", "USD $19/mes", "Panel, devoluciones y reportes b\u00e1sicos"],
  ["Growth", "USD $49/mes", "Starter m\u00e1s reclamaciones, automatizaciones e integraciones"],
  ["Business", "USD $99/mes", "Growth m\u00e1s inteligencia artificial"],
];

export function Gate({ plan, whatsapp, children }: { plan: string | null; whatsapp: string; children: ReactNode }) {
  const slug = usePathname().split("/")[2] ?? "";
  const allowed = slug === "soporte" || slug === "perfil" || (!!plan && (!business.includes(slug) || plan === "business") && (!growth.includes(slug) || plan !== "starter"));
  if (allowed) return children;
  const offer = (
    <section className="mx-auto mb-8 max-w-4xl text-center">
      <h1 className="text-xl font-bold">{plan ? "Tu plan no incluye este m\u00f3dulo" : "Tu cuenta est\u00e1 pendiente de activaci\u00f3n"}</h1>
      <div className="mt-5 grid gap-4 md:grid-cols-3">
        {plans.map(([name, price, text]) => (
          <div key={name} className="rounded-xl border border-slate-200 bg-white p-5">
            <h2 className="font-bold text-brand">{name}</h2>
            <p className="mt-2 text-2xl font-bold">{price}</p>
            <p className="mt-2 text-sm text-slate-600">{text}</p>
          </div>
        ))}
      </div>
      <img src="/soporte.svg" alt="" width={96} height={96} className="mx-auto mt-6" />
      <div className="mt-5 flex flex-wrap justify-center gap-3">
        <Link href="/panel/soporte" className="inline-flex items-center gap-2 rounded-lg bg-brand px-5 py-2 font-bold text-white"><img src="/soporte.svg" alt="" width={24} height={24} /> Escribir a soporte</Link>
        {whatsapp && <a href={`https://wa.me/${whatsapp}?text=Quiero%20activar%20mi%20plan`} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-lg border border-brand px-5 py-2 font-bold text-brand"><img src="/soporte.svg" alt="" width={24} height={24} /> Escribir por WhatsApp</a>}
      </div>
    </section>
  );
  return !plan && slug === "" ? <>{offer}{children}</> : offer;
}