"use server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireAdmin, roles } from "./admin";

const role = z.string().refine((r) => Object.hasOwn(roles, r));

export async function addUser(_: string, form: FormData) {
  const parsed = z.object({ email: z.email(), password: z.string().min(10).max(72), role }).safeParse(Object.fromEntries(form));
  if (!parsed.success) return "Revisa el correo y usa una contraseña de mínimo 10 caracteres.";
  const admin = await requireAdmin();
  if (!admin) return "Solo un administrador puede crear usuarios.";
  const { email, password } = parsed.data;
  const { data, error } = await admin.db.auth.admin.createUser({ email, password, email_confirm: true });
  if (error) return "No se pudo crear: " + error.message;
  const insert = await admin.db.from("company_members").insert({ company_id: admin.companyId, user_id: data.user.id, role: parsed.data.role });
  if (insert.error) {
    await admin.db.auth.admin.deleteUser(data.user.id);
    return "No se pudo agregar al equipo: " + insert.error.message;
  }
  revalidatePath("/panel/usuarios");
  return `Usuario ${email} creado.`;
}

export async function updateMember(form: FormData) {
  const data = z.object({ user_id: z.uuid(), role, active: z.enum(["true", "false"]) }).parse(Object.fromEntries(form));
  const admin = await requireAdmin();
  if (!admin || data.user_id === admin.userId) throw new Error("No permitido.");
  const { error } = await admin.db.from("company_members").update({ role: data.role, active: data.active === "true" })
    .eq("company_id", admin.companyId).eq("user_id", data.user_id);
  if (error) throw new Error("No se pudo actualizar.");
  revalidatePath("/panel/usuarios");
}
