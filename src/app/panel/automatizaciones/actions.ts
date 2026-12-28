"use server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

const schema = z.object({
  days_pending: z.coerce.number().int().min(1).max(365),
  repeat_limit: z.coerce.number().int().min(2).max(100),
  assignee: z.string().trim().max(80),
});

export async function saveRules(form: FormData) {
  const rules = schema.parse(Object.fromEntries(form));
  const db = await createClient();
  const { data: member } = await db.from("company_members").select("company_id").limit(1).maybeSingle();
  if (!member) throw new Error("Sin empresa.");
  const { error } = await db.from("alert_settings").upsert({ company_id: member.company_id, ...rules });
  if (error) throw new Error("No se pudieron guardar las reglas.");
  revalidatePath("/panel/automatizaciones");
}
