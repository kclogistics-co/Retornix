import { redirect } from "next/navigation";
import { Suspense } from "react";
import { createClient } from "@/lib/supabase/server";

const box = "rounded-xl border border-slate-200 bg-white p-5 text-sm";
const control = "block w-full rounded-lg border border-slate-300 bg-white px-3 py-2";

async function changePassword(form: FormData) {
  "use server";
  const password = String(form.get("password") ?? "");
  let message = "Las contrase\u00f1as deben coincidir y tener al menos 8 caracteres.";
  if (password.length >= 8 && password === form.get("confirm")) {
    const db = await createClient();
    const { error } = await db.auth.updateUser({ password });
    message = error ? "No se pudo cambiar la contrase\u00f1a." : "Contrase\u00f1a actualizada.";
  }
  redirect("/panel/perfil?m=" + encodeURIComponent(message));
}

async function Content({ searchParams }: { searchParams: Promise<{ m?: string }> }) {
  const { m } = await searchParams;
  const db = await createClient();
  const { data } = await db.auth.getUser();
  const info = data.user?.user_metadata ?? {};
  const rows = [
    ["Nombre", `${info.firstName ?? ""} ${info.lastName ?? ""}`],
    ["Empresa", info.company],
    ["Correo", data.user?.email],
    ["Tel\u00e9fono", info.phone],
  ];
  return (
    <div className="mx-auto max-w-lg space-y-4">
      <h1 className="text-2xl font-bold">Mi perfil</h1>
      <div className={box}>
        {rows.map(([label, value]) => <p key={label} className="py-1"><b>{label}:</b> {value}</p>)}
      </div>
      <form id="clave" action={changePassword} className={`${box} space-y-3`}>
        <h2 className="font-bold">Cambiar contrase&ntilde;a</h2>
        <input name="password" type="password" minLength={8} required placeholder="Nueva" aria-label="Nueva" autoComplete="new-password" className={control} />
        <input name="confirm" type="password" minLength={8} required placeholder="Confirmar" aria-label="Confirmar" autoComplete="new-password" className={control} />
        <button className="rounded-lg bg-brand px-4 py-2 font-bold text-white">Guardar</button>
        {m && <p role="status">{m}</p>}
      </form>
    </div>
  );
}

export default function Page(props: { searchParams: Promise<{ m?: string }> }) {
  return (
    <Suspense fallback={<p>Cargando...</p>}>
      <Content {...props} />
    </Suspense>
  );
}