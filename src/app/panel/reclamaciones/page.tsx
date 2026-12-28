import { Suspense } from "react";
import { createClient } from "@/lib/supabase/server";
import { updateClaim } from "./actions";
import { ClaimForm } from "./ClaimForm";
import { Evidence } from "./Evidence";
import { statuses } from "./statuses";

const money = new Intl.NumberFormat("es-CO", { style: "currency", currency: "COP", maximumFractionDigits: 0 });
const control = "rounded-md border border-slate-300 bg-white px-3 py-2";

async function Claims() {
  const db = await createClient();
  const { data, error } = await db
    .from("claims")
    .select("*, orders(number), claim_evidence(id, name, path)")
    .order("created_at", { ascending: false })
    .limit(50);

  if (error) return <p role="alert">No se pudieron cargar las reclamaciones.</p>;
  if (!data.length) return <p className="text-sm text-slate-600">Aún no hay reclamaciones registradas.</p>;

  const paths = data.flatMap((c) => c.claim_evidence.map((f: { path: string }) => f.path));
  const signed = paths.length ? (await db.storage.from("evidencias").createSignedUrls(paths, 3600)).data : [];
  const urls = new Map((signed ?? []).map((s) => [s.path, s.signedUrl]));

  return data.map((c) => (
    <article key={c.id} className="space-y-3 rounded-lg border border-slate-200 bg-white p-4 text-sm">
      <h2 className="font-semibold">Pedido {c.orders?.number}: {money.format(c.claimed)} reclamados</h2>
      <p>{c.description}</p>
      {c.responsible && <p className="text-slate-500">Responsable: {c.responsible}</p>}
      <form key={`${c.status}-${c.recovered}-${c.solution}`} action={updateClaim} className="flex flex-wrap items-end gap-3">
        <input type="hidden" name="id" value={c.id} />
        <label>Estado
          <select name="status" defaultValue={c.status} className={`block ${control}`}>
            {Object.entries(statuses).map(([v, t]) => <option key={v} value={v}>{t}</option>)}
          </select>
        </label>
        <label>Valor recuperado
          <input name="recovered" type="number" min={0} step="any" required defaultValue={c.recovered} className={`block ${control}`} />
        </label>
        <label className="flex-1">Solución
          <input name="solution" maxLength={1000} defaultValue={c.solution} className={`block w-full ${control}`} />
        </label>
        <button className={control}>Guardar</button>
      </form>
      <Evidence
        companyId={c.company_id}
        claimId={c.id}
        files={c.claim_evidence.map((f: { id: string; name: string; path: string }) => ({ ...f, url: urls.get(f.path) }))}
      />
    </article>
  ));
}

export default function Page() {
  return (
    <div className="mx-auto max-w-6xl space-y-5">
      <h1 className="text-2xl font-bold">Reclamaciones</h1>
      <ClaimForm />
      <Suspense fallback={<p>Cargando reclamaciones...</p>}>
        <Claims />
      </Suspense>
    </div>
  );
}
