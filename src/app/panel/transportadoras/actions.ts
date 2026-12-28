"use server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

export async function saveSent(form: FormData) {
  const carrier = z.string().min(1).max(60).parse(form.get("carrier"));
  const sent = z.coerce.number().int().min(0).max(10_000_000).parse(form.get("sent"));
  const db = await createClient();
  const { data: member } = await db.from("company_members").select("company_id").limit(1).maybeSingle();
  if (!member) throw new Error("Sin empresa.");
  const { error } = await db.from("carrier_shipments").upsert({ company_id: member.company_id, carrier, sent });
  if (error) throw new Error("No se pudo guardar.");
  revalidatePath("/panel/transportadoras");
}

export async function assignCarrier(form: FormData) {
  const id = z.uuid().parse(form.get("id"));
  const carrier = z.string().min(1).max(60).parse(form.get("carrier"));
  const db = await createClient();
  const { error } = await db.from("returns").update({ carrier }).eq("id", id);
  if (error) throw new Error("No se pudo asignar.");
  revalidatePath("/panel/transportadoras");
}
