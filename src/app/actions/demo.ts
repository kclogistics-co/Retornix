"use server";
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";
import { legalReady } from "@/config/legal";

const schema = z.object({
  name: z.string().trim().min(3, "Escribe tu nombre completo").max(100),
  company: z.string().trim().min(2, "Escribe el nombre de tu empresa").max(120),
  email: z.string().trim().toLowerCase().pipe(z.email("Correo no válido")),
  phone: z.string().trim().regex(/^\+?[\d\s-]{7,20}$/, "Teléfono no válido"),
  sector: z.string().min(1, "Elige un sector").max(60),
  monthly_orders: z.string().min(1, "Elige un rango").max(40),
  message: z.string().trim().max(1000),
  consent: z.literal("on", { error: "Debes autorizar el tratamiento de datos" }),
});

export type State = { ok?: boolean; message?: string; errors?: Record<string, string[] | undefined>; values?: Record<string, string> };

export async function requestDemo(_: State, form: FormData): Promise<State> {
  const values = Object.fromEntries([...form].map(([k, v]) => [k, String(v)]));
  if (values.website) return { ok: true }; // campo trampa para robots

  const parsed = schema.safeParse(values);
  if (!parsed.success) return { errors: z.flattenError(parsed.error).fieldErrors, values };

  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY;
  const fail = { message: "No pudimos registrar la solicitud. Inténtalo más tarde.", values };
  if (!url || !key || !legalReady) return fail;

  const db = createClient(url, key, { auth: { persistSession: false } });
  const { consent: _consent, ...data } = parsed.data;
  const since = new Date(Date.now() - 3_600_000).toISOString();
  const { count, error: countError } = await db.from("demo_requests")
    .select("id", { count: "exact", head: true }).eq("email", data.email).gte("created_at", since);
  if (countError) return fail;
  if ((count ?? 0) >= 3) return { message: "Ya recibimos varias solicitudes con este correo.", values };

  const { error } = await db.from("demo_requests").insert({ ...data, consent_at: new Date().toISOString() });
  return error ? fail : { ok: true };
}
