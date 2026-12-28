"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { reasons } from "./reasons";
import { statuses } from "./statuses";

const amount = z.coerce.number().min(0).max(999_999_999_999);
const text = (max: number) => z.string().trim().min(1).max(max);
const schema = z.object({
  reference: text(60),
  return_date: z.iso.date(),
  customer: text(160),
  phone: z.string().trim().regex(/^\+?[\d ]{7,18}$/),
  city: text(100),
  product: text(160),
  reason: z.string().refine((r) => reasons.includes(r)),
  value: amount,
  status: z.string().refine((s) => Object.hasOwn(statuses, s)),
  recovered: amount,
  notes: z.string().trim().max(1000),
  order_number: z.string().trim().max(60),
  return_cost: amount,
  evidence_path: z.string().max(300),
});

export async function createReturn(form: FormData) {
  const parsed = schema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return "Revisa los datos. El celular lleva solo números.";
  const { order_number, ...data } = parsed.data;
  const db = await createClient();
  const { data: member } = await db.from("company_members").select("company_id").limit(1).maybeSingle();
  if (!member) return "Primero crea tu empresa en la sección Pedidos.";
  let order_id: string | null = null;
  if (order_number) {
    const { data: order } = await db.from("orders").select("id").eq("number", order_number).maybeSingle();
    if (!order) return "No existe un pedido con ese número.";
    order_id = order.id;
  }
  const { error } = await db.from("returns").insert({ ...data, order_id, quantity: 1, company_id: member.company_id });
  if (error) return error.code === "23505" ? "Ya existe esa referencia." : "No se pudo guardar.";
  revalidatePath("/panel", "layout");
  return "";
}

export async function updateStatus(form: FormData) {
  const id = z.uuid().parse(form.get("id"));
  const recovered = amount.parse(form.get("recovered"));
  const status = String(form.get("status"));
  if (!Object.hasOwn(statuses, status)) throw new Error("Estado no válido.");
  const db = await createClient();
  const { error } = await db.from("returns").update({ status, recovered }).eq("id", id);
  if (error) throw new Error("No se pudo actualizar la devolución.");
  revalidatePath("/panel", "layout");
}
