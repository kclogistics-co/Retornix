"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { forms } from "./config";

// La base de datos solo permite estas operaciones al superadministrador.
export async function save(section: string, form: FormData) {
  if (!Object.hasOwn(forms, section)) throw new Error("Sección no válida.");
  const { table, fields } = forms[section];
  const row = Object.fromEntries(fields.map(([name]) => [name, String(form.get(name) ?? "").trim()]));
  const db = await createClient();
  const { error } = await db.from(table).insert(row);
  if (error) throw new Error("No se pudo guardar.");
  revalidatePath(`/admin/${section}`);
}

export async function remove(section: string, id: string) {
  if (!Object.hasOwn(forms, section)) throw new Error("Sección no válida.");
  const db = await createClient();
  const { error } = await db.from(forms[section].table).delete().eq("id", id);
  if (error) throw new Error("No se pudo eliminar.");
  revalidatePath(`/admin/${section}`);
}
