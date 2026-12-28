import type { Metadata } from "next";
import { AuthShell } from "@/components/auth/AuthShell";
import { RegisterForm } from "./RegisterForm";

export const metadata: Metadata = { title: "Crear cuenta | RETORNIX" };

export default function RegisterPage() {
  return (
    <AuthShell title="Registra tus datos" text="Ingresa tus datos para crear una cuenta en RETORNIX">
      <RegisterForm />
    </AuthShell>
  );
}
