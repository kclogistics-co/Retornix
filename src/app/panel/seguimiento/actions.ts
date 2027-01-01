"use server";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export async function markSent(form: FormData) {
  const db = await createClient();
  const { error } = await db.rpc("log_message", { oid: String(form.get("order_id")), step: String(form.get("stage")), msg: String(form.get("body")) });
  if (error) throw new Error("No se pudo marcar.");
  revalidatePath("/panel/seguimiento");
}

export async function saveTemplate(form: FormData) {
  const db = await createClient();
  const { data: member } = await db.from("company_members").select("company_id").limit(1).maybeSingle();
  if (!member) throw new Error("Sin empresa.");
  const { error } = await db.from("message_templates").upsert(
    { company_id: member.company_id, stage: String(form.get("stage")), body: String(form.get("body")).trim() },
    { onConflict: "company_id,stage" });
  if (error) throw new Error("No se pudo guardar la plantilla.");
  revalidatePath("/panel/seguimiento");
}
