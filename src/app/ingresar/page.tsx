import type { Metadata } from "next";
import { AuthShell } from "@/components/auth/AuthShell";
import { LoginForm } from "./LoginForm";

export const metadata: Metadata = { title: "Ingresar | RETORNIX", robots: { index: false, follow: false } };

export default function LoginPage() {
  return (
    <AuthShell title="¡Bienvenidos!" text="Ingresa tus datos para iniciar sesión">
      <LoginForm />
    </AuthShell>
  );
}
