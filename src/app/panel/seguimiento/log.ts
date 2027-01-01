"use server";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export async function record(oid: string, step: string, msg: string) {
  const db = await createClient();
  const { error } = await db.rpc("log_message", { oid, step, msg });
  if (error) throw new Error("No se pudo guardar en el historial.");
  revalidatePath("/panel/seguimiento");
}