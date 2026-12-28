"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { statuses } from "./statuses";

const schema = z.object({
  number: z.string().trim().min(1).max(60),
  reason: z.string().trim().min(1).max(200),
  quantity: z.coerce.number().int().min(1).max(1_000_000),
  value: z.coerce.number().min(0).max(999_999_999_999),
  return_cost: z.coerce.number().min(0).max(999_999_999_999),
  responsible: z.string().trim().max(120),
  notes: z.string().trim().max(1000),
});

export async function createReturn(_: string, form: FormData) {
  const parsed = schema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return "Revisa los datos de la devolución.";
  const { number, ...data } = parsed.data;
  const db = await createClient();
  const { data: order } = await db.from("orders").select("id, company_id").eq("number", number).maybeSingle();
  if (!order) return "No existe un pedido con ese número.";
  const { error } = await db.from("returns").insert({ ...data, order_id: order.id, company_id: order.company_id });
  if (error) return "No se pudo guardar.";
  revalidatePath("/panel", "layout");
  return "Devolución registrada.";
}

export async function updateStatus(form: FormData) {
  const id = z.uuid().parse(form.get("id"));
  const status = String(form.get("status"));
  if (!Object.hasOwn(statuses, status)) throw new Error("Estado no válido.");
  const db = await createClient();
  const { error } = await db.from("returns").update({ status }).eq("id", id);
  if (error) throw new Error("No se pudo cambiar el estado.");
  revalidatePath("/panel", "layout");
}
