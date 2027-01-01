"use server";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export async function saveProduct(form: FormData) {
  const db = await createClient();
  const { data: member } = await db.from("company_members").select("company_id").limit(1).maybeSingle();
  if (!member) return "Primero crea tu empresa en Pedidos.";
  const text = (k: string) => String(form.get(k) ?? "").trim();
  const image = text("image");
  const { error } = await db.from("products").insert({
    company_id: member.company_id, name: text("name"), sku: text("sku"), category: text("category"),
    stock: Math.max(0, Math.floor(Number(form.get("stock")) || 0)), image: image.startsWith("data:image/") ? image : "",
  });
  if (error) return error.code === "23505" ? "Ya existe ese producto." : "No se pudo guardar.";
  revalidatePath("/panel/productos");
  return "Producto guardado.";
}

export async function deleteProduct(form: FormData) {
  const db = await createClient();
  const { error } = await db.from("products").delete().eq("id", String(form.get("id")));
  if (error) throw new Error("No se pudo eliminar.");
  revalidatePath("/panel/productos");
}