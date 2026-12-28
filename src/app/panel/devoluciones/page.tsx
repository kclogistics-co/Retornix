import { Suspense } from "react";
import { createClient } from "@/lib/supabase/server";
import { ReturnForm } from "./ReturnForm";
import { ReturnsList } from "./ReturnsList";

async function Returns() {
  const db = await createClient();
  const { data, error } = await db
    .from("returns")
    .select("*, return_history(id, status, created_at)")
    .order("created_at", { ascending: false })
    .limit(1000);

  if (error) return <p role="alert">No se pudieron cargar las devoluciones.</p>;
  if (!data.length) return <p className="text-sm text-slate-600">Aún no hay devoluciones registradas.</p>;

  const paths = data.map((r) => r.evidence_path).filter(Boolean);
  const signed = paths.length ? (await db.storage.from("evidencias").createSignedUrls(paths, 3600)).data : [];
  const urls = new Map((signed ?? []).map((s) => [s.path, s.signedUrl]));

  return <ReturnsList rows={data.map((r) => ({ ...r, evidenceUrl: urls.get(r.evidence_path) ?? undefined }))} />;
}

async function NewReturn() {
  const db = await createClient();
  const { data } = await db.from("company_members").select("company_id").limit(1).maybeSingle();
  return data ? <ReturnForm companyId={data.company_id} /> : <p className="text-sm">Primero crea tu empresa en la sección Pedidos.</p>;
}

export default function Page() {
  return (
    <div className="mx-auto max-w-6xl space-y-5">
      <h1 className="text-2xl font-bold">Devoluciones</h1>
      <Suspense>
        <NewReturn />
      </Suspense>
      <Suspense fallback={<p>Cargando devoluciones...</p>}>
        <Returns />
      </Suspense>
    </div>
  );
}
