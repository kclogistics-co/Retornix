"use server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { states } from "./states";

export async function moveProduct(form: FormData) {
  const id = z.uuid().parse(form.get("id"));
  const status = String(form.get("inventory_status"));
  if (!Object.hasOwn(states, status)) throw new Error("Estado no válido.");
  const db = await createClient();
  const { data, error } = await db.from("returns").update({ inventory_status: status }).eq("id", id).select("id");
  if (error || !data.length) throw new Error("No se pudo registrar el movimiento.");
  revalidatePath("/panel/inventario");
}
