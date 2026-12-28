import { Suspense } from "react";
import { createClient } from "@/lib/supabase/server";
import { Report } from "./Report";

async function Content() {
  const db = await createClient();
  const { data, error } = await db.from("returns").select("*").order("return_date", { ascending: false }).limit(1000);
  if (error) return <p role="alert">No se pudieron cargar los datos.</p>;
  return <Report rows={data} />;
}

export default function Page() {
  return (
    <div className="mx-auto max-w-6xl space-y-5">
      <h1 className="text-xl font-extrabold">Informes</h1>
      <Suspense fallback={<p>Cargando…</p>}><Content /></Suspense>
    </div>
  );
}
