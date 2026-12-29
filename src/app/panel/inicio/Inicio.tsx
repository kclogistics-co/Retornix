import { Suspense } from "react";
import { createClient } from "@/lib/supabase/server";
import { Board } from "./Board";

async function Content() {
  const db = await createClient();
  const [banners, admin] = await Promise.all([
    db.from("banners").select("*").order("created_at", { ascending: false }),
    db.rpc("is_platform_admin"),
  ]);
  if (banners.error) return <p role="alert">No se pudieron cargar los anuncios. Revisa que hayas ejecutado el SQL de inicio.</p>;
  return <Board banners={banners.data} admin={admin.data === true} />;
}

export default function Inicio() {
  return (
    <div className="mx-auto max-w-6xl space-y-5">
      <div className="rounded-xl bg-[#0B1B33] p-6 text-white">
        <p className="text-sm font-bold text-[#2DD4BF]">RETORNIX</p>
        <h1 className="text-2xl font-extrabold">Bienvenido</h1>
        <p className="text-sm">Detecta pérdidas. Recupera rentabilidad.</p>
      </div>
      <Suspense fallback={<p>Cargando…</p>}><Content /></Suspense>
    </div>
  );
}
