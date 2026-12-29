"use client";
import { useActionState } from "react";
import { addUser } from "./actions";

const field = "mt-1 block w-full rounded-md border border-slate-300 px-3 py-2 font-normal";

export function AddUser({ roles }: { roles: Record<string, string> }) {
  const [message, action, pending] = useActionState(addUser, "");
  return (
    <form action={action} className="grid gap-3 rounded-xl border border-slate-200 bg-white p-5 text-sm font-bold sm:grid-cols-3">
      <h2 className="text-base sm:col-span-3">Agregar colaborador</h2>
      <label>Correo<input name="email" type="email" required className={field} /></label>
      <label>Contraseña temporal<input name="password" type="password" minLength={10} required autoComplete="new-password" className={field} /></label>
      <label>Rol<select name="role" defaultValue="operator" className={field}>{Object.entries(roles).map(([v, t]) => <option key={v} value={v}>{t}</option>)}</select></label>
      <button disabled={pending} className="rounded-md bg-blue-700 py-2 text-white disabled:opacity-50 sm:col-span-3">{pending ? "Creando…" : "Crear usuario"}</button>
      {message && <p role="status" className="sm:col-span-3">{message}</p>}
    </form>
  );
}
