"use client";

import Link from "next/link";
import { startTransition, useActionState } from "react";
import { Field } from "@/components/auth/Field";
import { signIn } from "./actions";

export function LoginForm() {
  const [error, action, pending] = useActionState(signIn, "");

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const data = new FormData(e.currentTarget);
        startTransition(() => action(data));
      }}
      className="mt-8 space-y-5"
    >
      <Field label="Correo" name="email" type="email" autoComplete="email" required />
      <Field label="Contraseña" name="password" type="password" autoComplete="current-password" required />
      {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
      <button disabled={pending} className="w-full rounded-lg bg-brand py-3 font-bold text-white disabled:opacity-60">
        {pending ? "Ingresando..." : "Iniciar sesión"}
      </button>
      <p className="text-center">
        ¿No tienes una cuenta? <Link href="/registro" className="font-bold text-brand">Regístrate</Link>
      </p>
    </form>
  );
}
