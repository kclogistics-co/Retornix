"use server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

const text = (max: number) => z.string().trim().min(1).max(max);
const schema = z.object({
  number: text(60), customer: text(160), product: text(160), city: text(100), address: text(200),
  phone: z.string().trim().regex(/^\+?[\d ]{7,18}$/), carrier: z.string().trim().max(100),
  total: z.coerce.number().min(0).max(999_999_999_999),
});

export async function newOrder(_: string, form: FormData) {
  const data = schema.safeParse(Object.fromEntries(form));
  if (!data.success) return "Revisa los datos. El celular lleva solo números.";
  const db = await createClient();
  const { data: member } = await db.from("company_members").select("company_id").limit(1).maybeSingle();
  if (!member) return "Primero crea tu empresa.";
  const { error } = await db.from("orders").insert({ ...data.data, company_id: member.company_id });
  if (error) return error.code === "23505" ? "Ya existe un pedido con ese número." : "No se pudo guardar.";
  revalidatePath("/panel", "layout");
  return "Pedido guardado. Ya puedes confirmarlo en la tabla.";
}
