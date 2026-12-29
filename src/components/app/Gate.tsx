"use client";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

const growth = ["reclamaciones", "automatizaciones", "integraciones"];
const business = ["ia", "inteligencia", "inteligencia-artificial"];

export function Gate({ plan, whatsapp, children }: { plan: string | null; whatsapp: string; children: ReactNode }) {
  const slug = usePathname().split("/")[2] ?? "";
  const free = slug === "" || slug === "soporte";
  const allowed = free || (!!plan && (!business.includes(slug) || plan === "business") && (!growth.includes(slug) || plan !== "starter"));
  if (allowed) return children;
  return (
    <div className="mx-auto max-w-lg rounded-xl border border-slate-200 bg-white p-6 text-center">
      <h1 className="text-xl font-bold">{plan ? "Tu plan no incluye este m\u00f3dulo" : "Tu cuenta est\u00e1 pendiente de activaci\u00f3n"}</h1>
      <p className="mt-2 text-sm text-slate-600">Escr&iacute;benos para realizar el pago y activar tu plan.</p>
      {whatsapp && <a href={`https://wa.me/${whatsapp}?text=Quiero%20activar%20mi%20plan`} target="_blank" rel="noreferrer" className="mt-4 inline-block rounded-lg bg-brand px-4 py-2 font-bold text-white">Escribir por WhatsApp</a>}
    </div>
  );
}