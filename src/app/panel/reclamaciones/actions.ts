"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { statuses } from "./statuses";

const amount = z.coerce.number().min(0).max(999_999_999_999);
const create = z.object({
  number: z.string().trim().min(1).max(60),
  description: z.string().trim().min(1).max(1000),
  claimed: amount,
  responsible: z.string().trim().max(120),
});

export async function createClaim(_: string, form: FormData) {
  const parsed = create.safeParse(Object.fromEntries(form));
  if (!parsed.success) return "Revisa los datos de la reclamación.";
  const { number, ...data } = parsed.data;
  const db = await createClient();
  const { data: order } = await db.from("orders").select("id, company_id").eq("number", number).maybeSingle();
  if (!order) return "No existe un pedido con ese número.";
  const { error } = await db.from("claims").insert({ ...data, order_id: order.id, company_id: order.company_id });
  if (error) return "No se pudo guardar.";
  revalidatePath("/panel", "layout");
  return "Reclamación registrada.";
}

export async function updateClaim(form: FormData) {
  const data = z
    .object({ id: z.uuid(), recovered: amount, solution: z.string().trim().max(1000) })
    .parse(Object.fromEntries(form));
  const status = String(form.get("status"));
  if (!Object.hasOwn(statuses, status)) throw new Error("Estado no válido.");
  const db = await createClient();
  const { id, ...changes } = data;
  const { error } = await db.from("claims").update({ ...changes, status }).eq("id", id);
  if (error) throw new Error("No se pudo actualizar la reclamación.");
  revalidatePath("/panel", "layout");
}
