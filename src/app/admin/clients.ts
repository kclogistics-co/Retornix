"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

async function run(form: FormData, accion: string) {
  const db = await createClient();
  const { error } = await db.rpc("admin_client", { cid: form.get("cid"), accion });
  if (error) redirect("/admin/facturacion?q=" + encodeURIComponent("No se pudo: " + error.message));
  revalidatePath("/admin/facturacion");
}

export async function block(form: FormData) {
  await run(form, "bloquear");
}

export async function unblock(form: FormData) {
  await run(form, "desbloquear");
}

export async function destroy(form: FormData) {
  if (!form.get("confirmar")) redirect("/admin/facturacion?q=" + encodeURIComponent("Marca la casilla para confirmar."));
  await run(form, "eliminar");
}