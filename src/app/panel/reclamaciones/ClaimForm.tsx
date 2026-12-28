"use client";

import { startTransition, useActionState } from "react";
import { createClaim } from "./actions";

const fields = [["number", "Número de pedido"], ["description", "Qué se reclama"], ["claimed", "Valor reclamado en pesos"], ["responsible", "Responsable"]];

export function ClaimForm() {
  const [message, action, pending] = useActionState(createClaim, "");

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const data = new FormData(e.currentTarget);
        startTransition(() => action(data));
      }}
      className="grid gap-3 rounded-lg border border-slate-200 bg-white p-4 text-sm sm:grid-cols-2"
    >
      {fields.map(([name, label]) => (
        <label key={name}>
          {label}
          <input name={name} required={name !== "responsible"} type={name === "claimed" ? "number" : "text"} min={0} step="any" className="w-full rounded-md border border-slate-300 px-3 py-2" />
        </label>
      ))}
      <button disabled={pending} className="rounded-md bg-brand px-4 py-2 font-semibold text-white disabled:opacity-60">
        {pending ? "Guardando..." : "Registrar reclamación"}
      </button>
      {message && <p role="status">{message}</p>}
    </form>
  );
}
