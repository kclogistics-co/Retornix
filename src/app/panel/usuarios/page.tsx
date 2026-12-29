import { Suspense } from "react";
import { updateMember } from "./actions";
import { AddUser } from "./AddUser";
import { requireAdmin, roles } from "./admin";

async function Content() {
  const admin = await requireAdmin();
  if (!admin) return <p className="rounded-xl border border-slate-200 bg-white p-5">Solo un administrador puede ver esta sección.</p>;
  const { data, error } = await admin.db.from("company_members").select("user_id, role, active").eq("company_id", admin.companyId);
  if (error) return <p role="alert">No se pudo cargar el equipo. Revisa que hayas ejecutado el SQL de usuarios.</p>;
  const members = await Promise.all(data.map(async (m) => ({ ...m, email: (await admin.db.auth.admin.getUserById(m.user_id)).data.user?.email ?? "Sin correo" })));

  return (
    <>
      <AddUser roles={roles} />
      <section className="rounded-xl border border-slate-200 bg-white p-5">
        <h2 className="font-bold">Equipo ({members.length})</h2>
        {members.map((m) => (
          <form key={`${m.user_id}-${m.role}-${m.active}`} action={updateMember} className="mt-3 flex flex-wrap items-center gap-3 border-t border-slate-200 pt-3 text-sm">
            <input type="hidden" name="user_id" value={m.user_id} />
            <div className="min-w-56 flex-1"><b>{m.email}</b><p className="text-slate-500">{m.active ? "Activo" : "Desactivado"}{m.user_id === admin.userId && " · Tú"}</p></div>
            {m.user_id === admin.userId ? <span>{roles[m.role]}</span> : (
              <>
                <select name="role" defaultValue={m.role} aria-label={`Rol de ${m.email}`} className="rounded-md border border-slate-300 bg-white px-3 py-2">{Object.entries(roles).map(([v, t]) => <option key={v} value={v}>{t}</option>)}</select>
                <select name="active" defaultValue={String(m.active)} aria-label={`Acceso de ${m.email}`} className="rounded-md border border-slate-300 bg-white px-3 py-2"><option value="true">Activo</option><option value="false">Desactivado</option></select>
                <button className="rounded-md bg-blue-700 px-3 py-2 font-bold text-white">Guardar</button>
              </>
            )}
          </form>
        ))}
      </section>
      <p className="text-sm text-slate-500">Administrador, Gerente y Operador pueden crear, editar y eliminar devoluciones. Analista solo consulta. Solo el Administrador gestiona usuarios.</p>
    </>
  );
}

export default function Page() {
  return (
    <div className="mx-auto max-w-6xl space-y-5">
      <h1 className="text-xl font-extrabold">Usuarios y equipos</h1>
      <Suspense fallback={<p>Cargando…</p>}><Content /></Suspense>
    </div>
  );
}
