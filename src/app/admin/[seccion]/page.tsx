import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { sections } from "../sections";

export function generateStaticParams() {
  return sections.filter(([slug]) => slug).map(([seccion]) => ({ seccion }));
}

async function Content({ params }: { params: Promise<{ seccion: string }> }) {
  const { seccion } = await params;
  const current = sections.find(([slug]) => slug === seccion);
  if (!current) notFound();
  return (
    <div className="rounded-xl border border-dashed border-slate-300 bg-white p-8">
      <h1 className="text-xl font-extrabold">{current[1]}</h1>
      <p className="mt-2 text-sm text-slate-500">Este módulo todavía no está construido.</p>
      {seccion === "soporte" && <Link href="/panel/soporte" className="mt-3 inline-block font-bold text-brand">Atender tickets</Link>}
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
