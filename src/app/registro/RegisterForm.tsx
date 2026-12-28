"use client";

import Link from "next/link";
import { startTransition, useActionState } from "react";
import { Field } from "@/components/auth/Field";
import { signUp } from "./actions";

const profiles = [["tienda", "Tienda en línea"], ["distribuidor", "Distribuidor"], ["logistica", "Logística"]];

export function RegisterForm() {
  const [state, action, pending] = useActionState(signUp, { ok: false, message: "" });

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const data = new FormData(e.currentTarget);
        startTransition(() => action(data));
      }}
      className="mt-8 space-y-4"
    >
      <Field hideLabel label="Nombre" name="firstName" autoComplete="given-name" required />
      <Field hideLabel label="Apellido" name="lastName" autoComplete="family-name" required />
      <Field hideLabel label="Empresa" name="company" autoComplete="organization" required />
      <div className="flex items-start gap-2">
        <span className="rounded-md border border-slate-300 bg-soft px-3 py-2.5">+57</span>
        <div className="flex-1">
          <Field hideLabel label="Número de teléfono" name="phone" type="tel" autoComplete="tel-national" required />
        </div>
      </div>
      <Field hideLabel label="Correo" name="email" type="email" autoComplete="email" required />
      <Field hideLabel label="Contraseña" name="password" type="password" autoComplete="new-password" minLength={8} required />
      <Field hideLabel label="Confirmar contraseña" name="confirm" type="password" autoComplete="new-password" required />
      <fieldset>
        <legend className="mb-2">Selecciona tu perfil</legend>
        <div className="flex flex-wrap justify-center gap-5">
          {profiles.map(([value, text]) => (
            <label key={value} className="flex items-center gap-2">
              <input type="radio" name="profile" value={value} required className="size-4 accent-brand" />
              {text}
            </label>
          ))}
        </div>
      </fieldset>
      {state.message && <p role="status" className={`text-sm ${state.ok ? "text-navy" : "text-red-600"}`}>{state.message}</p>}
      <button disabled={pending || state.ok} className="w-full rounded-lg bg-brand py-3 font-bold text-white disabled:opacity-60">
        {pending ? "Creando cuenta..." : "Crear cuenta"}
      </button>
      <p className="text-center">
        ¿Ya tienes una cuenta? <Link href="/ingresar" className="font-bold text-brand">Iniciar sesión</Link>
      </p>
    </form>
  );
}
