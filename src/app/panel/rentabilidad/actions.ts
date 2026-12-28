"use server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

const amount = z.coerce.number().min(0).max(999_999_999_999);
const schema = z.object({ id: z.uuid(), return_cost: amount, product_cost: amount, admin_cost: amount, recovered: amount });

export async function saveCosts(form: FormData) {
  const { id, ...costs } = schema.parse(Object.fromEntries(form));
  const db = await createClient();
  const { data, error } = await db.from("returns").update(costs).eq("id", id).select("id");
  if (error || !data.length) throw new Error("No se pudieron guardar los costos.");
  revalidatePath("/panel", "layout");
}
