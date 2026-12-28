"use client";

import { useActionState } from "react";
import { signIn } from "./actions";

const input = "mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-slate-900 focus:outline-2 focus:outline-[#2563EB]";

export function LoginForm() {
  const [error, action, pending] = useActionState(signIn, "");

  return (
    <form action={action} className="mt-6 space-y-4 text-sm">
      <label className="block">
        Correo
        <input name="email" type="email" autoComplete="email" required className={input} />
      </label>
      <label className="block">
        Contraseña
        <input name="password" type="password" autoComplete="current-password" required className={input} />
      </label>
      {error && <p role="alert" className="text-red-700">{error}</p>}
      <button disabled={pending} className="w-full rounded-md bg-[#2563EB] px-4 py-2 font-semibold text-white disabled:opacity-60">
        {pending ? "Ingresando..." : "Ingresar"}
      </button>
    </form>
  );
}
