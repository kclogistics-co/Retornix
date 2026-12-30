import { notFound } from "next/navigation";
import { Suspense } from "react";
import { modules } from "../../../components/app/modules";

export function generateStaticParams() {
  return modules.filter((m) => m.slug && !["pedidos", "devoluciones", "reclamaciones", "soporte", "seguimiento"].includes(m.slug)).map((m) => ({ modulo: m.slug }));
}

async function Content({ params }: { params: Promise<{ modulo: string }> }) {
  const { modulo } = await params;
  const current = modules.find((m) => m.slug === modulo);
  if (!current) notFound();

  return (
    <div className="mx-auto max-w-6xl">
      <h1 className="text-2xl font-bold">{current.name}</h1>
      <p className="mt-3 text-sm text-slate-600">Este módulo todavía está en construcción.</p>
    </div>
  );
}

export default function ModulePage({ params }: { params: Promise<{ modulo: string }> }) {
  return (
    <Suspense>
      <Content params={params} />
    </Suspense>
  );
}
