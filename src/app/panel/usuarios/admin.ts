import { createClient as createAdmin } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";

export const roles: Record<string, string> = { admin: "Administrador", manager: "Gerente", operator: "Operador", analyst: "Analista" };

// Solo devuelve el cliente con la clave secreta a un administrador activo de la empresa.
export async function requireAdmin() {
  const session = await createClient();
  const { data: { user } } = await session.auth.getUser();
  if (!user) return null;
  const { data: me } = await session.from("company_members").select("company_id, role, active").eq("user_id", user.id).maybeSingle();
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY;
  if (!me?.active || me.role !== "admin" || !url || !key) return null;
  return { db: createAdmin(url, key, { auth: { persistSession: false } }), companyId: me.company_id as string, userId: user.id };
}
