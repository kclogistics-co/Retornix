"use server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

const money = z.number().min(0).max(999_999_999);
const product = z.object({ id: z.uuid().optional(), name: z.string().trim().min(2).max(120), cost: money, prices: z.record(z.string().regex(/^[1-9]\d?$/), money) });
const order = z.object({
  order_id: z.uuid().optional(),
  order_date: z.iso.date(), customer: z.string().trim().min(2).max(120), phone: z.string().trim().regex(/^\+?[\d ]{7,18}$/),
  address: z.string().trim().min(3).max(200), city: z.string().trim().min(2).max(100), detail: z.string().trim().min(3).max(600),
  note: z.string().trim().max(300), price: money, status: z.string().max(30),
});

async function context() {
  const db = await createClient();
  const { data } = await db.from("company_members").select("company_id").limit(1).maybeSingle();
  return { db, company_id: data?.company_id as string };
}
const done = (error: unknown) => { revalidatePath("/panel", "layout"); return error ? "No se pudo guardar. Revisa tus permisos." : ""; };

export async function saveProduct(input: unknown) {
  const p = product.safeParse(input);
  if (!p.success) return "Escribe el nombre, el costo y al menos un precio.";
  const { db, company_id } = await context();
  return done((await db.from("confirm_products").upsert({ ...p.data, company_id })).error);
}
export async function removeProduct(id: string) {
  const { db } = await context();
  return done((await db.from("confirm_products").delete().eq("id", id)).error);
}
export async function saveOrder(input: unknown) {
  const o = order.safeParse(input);
  if (!o.success) return "Completa nombre, teléfono, dirección, ciudad y detalle.";
  const { db, company_id } = await context();
  if (o.data.order_id) {
    const { data: found } = await db.from("confirm_orders").select("id").eq("order_id", o.data.order_id).maybeSingle();
    if (found) return done((await db.from("confirm_orders").update(o.data).eq("id", found.id)).error);
  }
  return done((await db.from("confirm_orders").insert({ ...o.data, company_id })).error);
}
export async function setStatus(id: string, status: string) {
  const { db } = await context();
  return done((await db.from("confirm_orders").update({ status: status.slice(0, 30) }).eq("id", id)).error);
}
