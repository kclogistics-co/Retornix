"use server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { kinds } from "./kinds";

const schema = z.object({
  kind: z.string().refine((k) => Object.hasOwn(kinds, k)), title: z.string().trim().min(2).max(120),
  body: z.string().trim().max(600), button: z.string().trim().max(40),
  link_url: z.string().trim().max(500).regex(/^(https:\/\/\S+)?$/),
});

export async function createBanner(_: string, form: FormData) {
  const parsed = schema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return "Escribe un título. El enlace debe empezar por https://";
  const db = await createClient();
  const { data: admin } = await db.rpc("is_platform_admin");
  if (!admin) return "Solo el administrador puede publicar.";
  let image_url = "";
  const file = form.get("image");
  if (file instanceof File && file.size) {
    const path = `${crypto.randomUUID()}.jpg`;
    const { error } = await db.storage.from("banners").upload(path, file, { contentType: "image/jpeg" });
    if (error) return "No se pudo subir la imagen: " + error.message;
    image_url = db.storage.from("banners").getPublicUrl(path).data.publicUrl;
  }
  const { error } = await db.from("banners").insert({ ...parsed.data, image_url });
  revalidatePath("/panel", "layout");
  return error ? "No se pudo publicar: " + error.message : "Anuncio publicado.";
}

export async function toggleBanner(id: string, active: boolean) {
  const db = await createClient();
  await db.from("banners").update({ active }).eq("id", id);
  revalidatePath("/panel", "layout");
}

export async function deleteBanner(id: string) {
  const db = await createClient();
  const { data } = await db.from("banners").delete().eq("id", id).select("image_url");
  const path = data?.[0]?.image_url.split("/banners/")[1];
  if (path) await db.storage.from("banners").remove([path]);
  revalidatePath("/panel", "layout");
}
