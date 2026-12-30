"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

async function context() {
  const db = await createClient();
  const { data } = await db.from("orders").select("company_id").limit(1).maybeSingle();
  return { db, company_id: data?.company_id as string | undefined };
}

function done(msg: string): never {
  revalidatePath("/panel/finanzas");
  redirect(`/panel/finanzas?msg=${encodeURIComponent(msg)}`);
}

const num = (s: string) => Number(s.replace(/\./g, "").replace(",", "."));
const row = /^(\d{6,})\s+(\d{2})\/(\d{2})\/(\d{4})\s+(\d{1,2}):(\d{2})\s*([ap])\.?\s*m\.?\s+(ENTRADA|SALIDA)\s+(-?)\$\s*([\d.,]+)\s+(-?)\$\s*([\d.,]+)\s+(.*)$/i;

export async function saveWallet(form: FormData) {
  const { db, company_id } = await context();
  if (!company_id) done("No se encontro la empresa.");
  const account = String(form.get("account"));
  const moves = String(form.get("text")).split(/\r?\n/).flatMap((line) => {
    const m = line.trim().match(row);
    if (!m) return [];
    const [, id, d, mo, y, h, min, ap, , sign, amount, psign, prev, description] = m;
    const hour = (Number(h) % 12) + (ap.toLowerCase() === "p" ? 12 : 0);
    return [{
      company_id, account, move_id: Number(id),
      moved_at: `${y}-${mo}-${d}T${String(hour).padStart(2, "0")}:${min}:00-05:00`,
      amount: (sign ? -1 : 1) * num(amount),
      previous: (psign ? -1 : 1) * num(prev),
      description: description.trim(),
    }];
  });
  if (!moves.length) done("No se reconocio ningun movimiento. Copia las filas completas.");
  const { error } = await db.from("wallet_moves").upsert(moves, { onConflict: "company_id,move_id", ignoreDuplicates: true });
  done(error ? "No se pudo guardar la cartera." : `${moves.length} movimientos leidos (los repetidos no se duplican).`);
}

export async function saveAd(form: FormData) {
  const { db, company_id } = await context();
  const amount = num(String(form.get("amount")));
  if (!company_id || !(amount > 0)) done("Revisa el valor.");
  const { error } = await db.from("ad_expenses").insert({ company_id, amount, spent_on: String(form.get("date")) });
  done(error ? "No se pudo guardar el gasto." : "Publicidad guardada.");
}

export async function deleteAd(form: FormData) {
  const { db } = await context();
  const { error } = await db.from("ad_expenses").delete().eq("id", String(form.get("id")));
  done(error ? "No se pudo borrar." : "Gasto borrado.");
}