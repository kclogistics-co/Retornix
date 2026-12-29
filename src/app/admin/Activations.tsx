import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { block, destroy, unblock } from "./clients";
import { createClient } from "@/lib/supabase/server";

type Company = { id: string; name: string; email: string | null; plan: string | null; expires: string | null; active: boolean; blocked: boolean };
const control = "rounded-lg border border-slate-300 px-2 py-1";

async function activate(form: FormData) {
  "use server";
  const db = await createClient();
  const { error } = await db.rpc("admin_activate", {
    cid: form.get("cid"), new_plan: form.get("plan"), amount: Number(form.get("amount")),
    method: form.get("method"), reference: form.get("reference"),
  });
  if (error) redirect("/admin/facturacion?q=" + encodeURIComponent(error.code === "23505" ? "Esa referencia de pago ya fue usada." : "No se pudo activar: " + error.message));
  revalidatePath("/admin/facturacion");
}

export async function Activations({ aviso }: { aviso: string }) {
  const db = await createClient();
  const { data, error } = await db.rpc("admin_subscriptions");
  if (error) return <p role="alert">No se pudo cargar. Revisa el SQL 009.</p>;
  return (
    <div className="space-y-3 text-sm">
      {aviso && <p role="alert" className="font-bold text-red-600">{aviso}</p>}
      {(data as Company[]).map((c) => (
        <form key={c.id} action={activate} className="flex flex-wrap items-center gap-2 rounded-xl border border-slate-200 bg-white p-4">
          <p className="w-full"><b>{c.name}</b> {c.email} | {c.plan ? `${c.plan}, ${c.active ? "activa" : "vencida"}, vence ${c.expires}` : "pendiente"}</p>
          <input type="hidden" name="cid" value={c.id} />
          <select name="plan" defaultValue={c.plan ?? "starter"} aria-label="Plan" className={control}>
            <option value="starter">Starter</option><option value="growth">Growth</option><option value="business">Business</option>
          </select>
          <input name="amount" type="number" min={1} required placeholder="Valor recibido COP" className={control} />
          <select name="method" aria-label="Medio de pago" className={control}>
            <option>Nequi</option><option>Bancolombia</option><option>Otro</option>
          </select>
          <input name="reference" required minLength={3} maxLength={80} placeholder="Referencia del pago" className={control} />
          <button className="rounded-lg bg-brand px-4 py-1.5 font-bold text-white">Activar 30 d&iacute;as</button>
          {c.blocked && <b className="text-red-600">Bloqueada</b>}
          <button formAction={c.blocked ? unblock : block} formNoValidate className={control}>{c.blocked ? "Desbloquear" : "Bloquear"}</button>
          <label className="flex items-center gap-1"><input type="checkbox" name="confirmar" /> Confirmo eliminar</label>
          <button formAction={destroy} formNoValidate className="rounded-lg border border-red-600 px-3 py-1 text-red-600">Eliminar</button>
        </form>
      ))}
    </div>
  );
}