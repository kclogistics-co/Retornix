"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

export async function reply(form: FormData) {
  const data = z.object({ ticket_id: z.uuid(), body: z.string().trim().min(1).max(2000) }).parse(Object.fromEntries(form));
  const db = await createClient();
  const { error } = await db.from("ticket_messages").insert(data);
  if (error) throw new Error("No se pudo enviar la respuesta.");
  revalidatePath("/panel/soporte");
  revalidatePath("/admin/soporte");
}

export async function manage(form: FormData) {
  const { id, ...changes } = z
    .object({ id: z.uuid(), status: z.enum(["abierto", "en_proceso", "resuelto"]), assigned_to: z.string().trim().max(160) })
    .parse(Object.fromEntries(form));
  const db = await createClient();
  const { error } = await db.from("tickets").update(changes).eq("id", id);
  if (error) throw new Error("No se pudo actualizar el ticket.");
  revalidatePath("/panel/soporte");
  revalidatePath("/admin/soporte");
}
