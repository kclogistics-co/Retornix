import { Suspense } from "react";
import { createClient } from "@/lib/supabase/server";
import { manage, reply } from "./actions";

const names = { abierto: "Abierto", en_proceso: "En proceso", resuelto: "Resuelto" };
const date = new Intl.DateTimeFormat("es-CO", { timeZone: "America/Bogota", dateStyle: "short", timeStyle: "short" });
const control = "rounded-md border border-slate-300 bg-white px-3 py-2";

async function Tickets() {
  const db = await createClient();
  const { data: auth } = await db.auth.getUser();
  const support = ["superadmin", "support"].includes(auth.user?.app_metadata.role);
  const { data, error } = await db.from("tickets").select("*, ticket_messages(id, from_support, body, created_at)").order("created_at", { ascending: false }).limit(50);

  if (error) return <p role="alert">No se pudieron cargar los tickets.</p>;
  if (!data.length) return <p className="text-sm text-slate-600">No hay tickets. Usa el botón de ayuda para abrir uno.</p>;

  const paths = data.map((t) => t.photo_path).filter(Boolean);
  const signed = paths.length ? (await db.storage.from("soporte").createSignedUrls(paths, 3600)).data : [];
  const urls = new Map((signed ?? []).map((s) => [s.path, s.signedUrl]));

  return (
    <div className="space-y-4">
      {support && <p className="font-semibold">Sin resolver: {data.filter((t) => t.status !== "resuelto").length}</p>}
      {data.map((t) => (
        <article key={t.id} className="space-y-3 rounded-lg border border-slate-200 bg-white p-4 text-sm">
          <h2 className="font-semibold">{t.kind}: {t.subject}</h2>
          <p className="text-slate-500">{t.email}, {date.format(new Date(t.created_at))}. Estado: {names[t.status as keyof typeof names]}{t.assigned_to && `. Asignado a ${t.assigned_to}`}</p>
          <p className="whitespace-pre-wrap">{t.message}</p>
          {t.photo_path && <a href={urls.get(t.photo_path) ?? undefined} target="_blank" rel="noreferrer" className="text-brand underline">Ver evidencia</a>}
          {[...t.ticket_messages].sort((a, b) => a.id - b.id).map((m) => (
            <p key={m.id} className="whitespace-pre-wrap rounded-md bg-soft p-2"><strong>{m.from_support ? "Soporte" : "Usuario"}:</strong> {m.body}</p>
          ))}
          <form action={reply} className="flex gap-2">
            <input type="hidden" name="ticket_id" value={t.id} />
            <input name="body" required maxLength={2000} aria-label="Respuesta" placeholder="Escribe una respuesta" className={`min-w-0 flex-1 ${control}`} />
            <button className={control}>Responder</button>
          </form>
          {support && (
            <form key={`${t.status}-${t.assigned_to}`} action={manage} className="flex flex-wrap gap-2">
              <input type="hidden" name="id" value={t.id} />
              <input name="assigned_to" defaultValue={t.assigned_to} aria-label="Asignar a" placeholder="Asignar a (nombre o correo)" className={control} />
              <select name="status" defaultValue={t.status} aria-label="Estado" className={control}>
                {Object.entries(names).map(([v, n]) => <option key={v} value={v}>{n}</option>)}
              </select>
              <button className={control}>Guardar</button>
            </form>
          )}
        </article>
      ))}
    </div>
  );
}

export default function Page() {
  return (
    <div className="mx-auto max-w-4xl space-y-5 pb-20">
      <h1 className="text-2xl font-bold">Soporte</h1>
      <Suspense fallback={<p>Cargando tickets...</p>}>
        <Tickets />
      </Suspense>
    </div>
  );
}
