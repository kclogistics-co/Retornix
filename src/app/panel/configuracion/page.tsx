import { Suspense } from "react";
import { createClient } from "@/lib/supabase/server";
import { Settings } from "./Settings";

async function Content() {
  const db = await createClient();
  const { data: { user } } = await db.auth.getUser();
  if (!user) return <p>Inicia sesión de nuevo.</p>;
  const { data: me } = await db.from("company_members").select("company_id, role").eq("user_id", user.id).maybeSingle();
  if (!me) return <p>No tienes una empresa asignada.</p>;
  const { data: company, error } = await db.from("companies").select("id, name, nit, phone, email, city, logo").eq("id", me.company_id).maybeSingle();
  if (error || !company) return <p role="alert">No se pudieron cargar los datos. Revisa que hayas ejecutado el SQL de configuración.</p>;
  return <Settings company={company} admin={me.role === "admin"} />;
}

export default function Page() {
  return (
    <div className="mx-auto max-w-4xl space-y-5">
      <h1 className="text-xl font-extrabold">Configuración</h1>
      <Suspense fallback={<p>Cargando…</p>}><Content /></Suspense>
    </div>
  );
}
