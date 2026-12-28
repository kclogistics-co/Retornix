"use server";

import { z } from "zod";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

const schema = z
  .object({
    firstName: z.string().trim().min(1).max(60),
    lastName: z.string().trim().min(1).max(60),
    company: z.string().trim().min(1).max(120),
    phone: z.string().trim().regex(/^\d{7,15}$/),
    email: z.string().trim().pipe(z.email()),
    password: z.string().min(8).max(72),
    confirm: z.string(),
    profile: z.enum(["tienda", "distribuidor", "logistica"]),
  })
  .refine((d) => d.password === d.confirm, { path: ["confirm"] });

export async function signUp(_: { ok: boolean; message: string }, form: FormData) {
  const parsed = schema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { ok: false, message: "Revisa los datos. El teléfono lleva solo números y las contraseñas deben coincidir." };

  const { email, password, firstName, lastName, company, phone, profile } = parsed.data;
  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: { data: { firstName, lastName, company, phone: `57${phone}`, profile } },
  });

  if (error) return { ok: false, message: "No se pudo crear la cuenta. Intenta más tarde." };
  if (data.session) redirect("/panel");
  return { ok: true, message: "Revisa tu correo para confirmar la cuenta y después inicia sesión." };
}
