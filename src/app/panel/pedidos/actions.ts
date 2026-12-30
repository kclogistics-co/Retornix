"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { carrierStates, statuses } from "./statuses";

const order = z.object({
  number: z.string().trim().min(1).max(60),
  customer: z.string().trim().min(1).max(160),
  product: z.string().trim().min(1).max(160),
  carrier: z.string().trim().max(100),
  total: z.coerce.number().min(0).max(999_999_999_999),
});

export async function createCompany(_: string, form: FormData) {
  const name = z.string().trim().min(1).max(120).safeParse(form.get("name"));
  if (!name.success) return "Escribe el nombre de la empresa.";
  const db = await createClient();
  const { error } = await db.rpc("create_company", { company_name: name.data });
  if (error) return "No se pudo crear la empresa.";
  revalidatePath("/panel", "layout");
  return "";
}

export async function createOrder(_: string, form: FormData) {
  const data = order.safeParse(Object.fromEntries(form));
  if (!data.success) return "Revisa los datos del pedido.";
  const db = await createClient();
  const { data: member } = await db.from("company_members").select("company_id").limit(1).maybeSingle();
  if (!member) return "Primero crea tu empresa.";
  const { error } = await db.from("orders").insert({ ...data.data, company_id: member.company_id });
  if (error) return error.code === "23505" ? "Ya existe un pedido con ese número." : "No se pudo guardar.";
  revalidatePath("/panel", "layout");
  return "Pedido guardado.";
}

export async function updateStatus(form: FormData) {
  const id = z.uuid().parse(form.get("id"));
  const value = String(form.get("status"));
  const carrier = Object.hasOwn(carrierStates, value) ? carrierStates[value] : undefined;
  if (!carrier && !Object.hasOwn(statuses, value)) throw new Error("Estado no válido.");
  const db = await createClient();
  const { data: current } = await db.from("orders").select("status").eq("id", id).maybeSingle();
  if (!current) throw new Error("No se encontró el pedido.");
  // Si el estado general no cambia, se conserva lo que informó la transportadora.
  if (!carrier && value === current.status) return;
  const { error } = await db.from("orders").update(carrier ? { status: carrier[1], carrier_state: value } : { status: value, carrier_state: "" }).eq("id", id);
  if (error) throw new Error("No se pudo cambiar el estado.");
  revalidatePath("/panel", "layout");
}
