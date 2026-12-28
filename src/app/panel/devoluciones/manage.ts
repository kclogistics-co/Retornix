"use server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

const text = (max: number) => z.string().trim().min(1).max(max);
const amount = z.coerce.number().min(0).max(999_999_999_999);
const schema = z.object({
  id: z.uuid(), reference: text(60), return_date: z.iso.date(), customer: text(160),
  phone: z.string().trim().regex(/^\+?[\d ]{7,18}$/), city: text(100), product: text(160),
  reason: text(100), value: amount, return_cost: amount, notes: z.string().trim().max(1000),
});

export async function editReturn(form: FormData) {
  const parsed = schema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return "Revisa los datos. El celular lleva solo números.";
  const { id, ...data } = parsed.data;
  const db = await createClient();
  const { data: done, error } = await db.from("returns").update(data).eq("id", id).select("id");
  if (error?.code === "23505") return "Ya existe esa guía.";
  if (error || !done.length) return "No se pudo guardar. " + (error?.message ?? "Sin permiso.");
  revalidatePath("/panel", "layout");
  return "";
}

export async function deleteReturn(id: string) {
  if (!z.uuid().safeParse(id).success) return "Registro no válido.";
  const db = await createClient();
  const { data: done, error } = await db.from("returns").delete().eq("id", id).select("evidence_path");
  if (error || !done.length) return "No se pudo eliminar. " + (error?.message ?? "Sin permiso.");
  if (done[0].evidence_path) await db.storage.from("evidencias").remove([done[0].evidence_path]);
  revalidatePath("/panel", "layout");
  return "";
}
