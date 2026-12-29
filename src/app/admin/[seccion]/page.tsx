import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Banner } from "../Banner";
import { Module } from "../Module";
import { sections } from "../sections";

export function generateStaticParams() {
  return sections.filter(([slug]) => slug && slug !== "soporte").map(([seccion]) => ({ seccion }));
}

type Props = { params: Promise<{ seccion: string }>; searchParams: Promise<{ q?: string; page?: string }> };

async function Content({ params, searchParams }: Props) {
  const { seccion } = await params;
  if (!seccion || seccion === "soporte" || !sections.some(([slug]) => slug === seccion)) notFound();
  const { q = "", page = "1" } = await searchParams;
  return (
    <div className="space-y-5">
      <Banner slug={seccion} />
      <Module section={seccion} q={q} page={Number(page) || 1} />
    </div>
  );
}

export default function Page(props: Props) {
  return (
    <Suspense fallback={<p>Cargando...</p>}>
      <Content {...props} />
    </Suspense>
  );
}
