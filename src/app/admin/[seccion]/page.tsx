import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Banner } from "../Banner";
import { sections } from "../sections";

export function generateStaticParams() {
  return sections.filter(([slug]) => slug && slug !== "soporte").map(([seccion]) => ({ seccion }));
}

async function Content({ params }: { params: Promise<{ seccion: string }> }) {
  const { seccion } = await params;
  if (!sections.some(([slug]) => slug === seccion)) notFound();
  return (
    <div className="space-y-5">
      <Banner slug={seccion} />
      <p className="rounded-xl border border-dashed border-slate-300 bg-white p-6 text-sm text-slate-500">Módulo en construcción.</p>
    </div>
  );
}

export default function Page({ params }: { params: Promise<{ seccion: string }> }) {
  return (
    <Suspense>
      <Content params={params} />
    </Suspense>
  );
}
