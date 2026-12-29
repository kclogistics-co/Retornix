"use server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

const opt = (max: number) => z.string().trim().max(max);
const company = z.object({ id: z.uuid(), name: opt(120).min(2), nit: opt(30), phone: opt(30), email: opt(160), city: opt(160),
  logo: z.string().max(200_000).regex(/^(data:image\/png;base64,[A-Za-z0-9+/=]+)?$/) });

export async function saveCompany(_: string, form: FormData) {
  const parsed = company.safeParse(Object.fromEntries(form));
  if (!parsed.success) return "Revisa los datos.";
  const { id, logo, ...data } = parsed.data;
  const db = await createClient();
  const { data: done, error } = await db.from("companies").update(logo ? { ...data, logo } : data).eq("id", id).select("id");
  if (error || !done.length) return "No se pudo guardar. Solo el administrador puede cambiar estos datos.";
  revalidatePath("/panel/configuracion");
  return "Datos guardados.";
}

export async function changePassword(_: string, form: FormData) {
  const password = String(form.get("password"));
  if (password.length < 10 || password !== form.get("repeat")) return "Mínimo 10 caracteres y deben coincidir.";
  const db = await createClient();
  const { error } = await db.auth.updateUser({ password });
  return error ? "No se pudo cambiar: " + error.message : "Contraseña actualizada.";
}
