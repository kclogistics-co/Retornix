"use client";

import { startTransition, useActionState } from "react";
import { createReturn } from "./actions";

const fields = [
  ["number", "Número de pedido"], ["reason", "Motivo"], ["quantity", "Cantidad"],
  ["value", "Valor devuelto en pesos"], ["return_cost", "Costo del envío de regreso"], ["responsible", "Responsable"], ["notes", "Observaciones"],
];
const numbers = ["quantity", "value", "return_cost"];

export function ReturnForm() {
  const [message, action, pending] = useActionState(createReturn, "");

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const data = new FormData(e.currentTarget);
        startTransition(() => action(data));
      }}
      className="grid gap-3 rounded-lg border border-slate-200 bg-white p-4 text-sm sm:grid-cols-3"
    >
      {fields.map(([name, label]) => (
        <label key={name}>
          {label}
          <input
            name={name}
            required={!["responsible", "notes"].includes(name)}
            type={numbers.includes(name) ? "number" : "text"}
            min={name === "quantity" ? 1 : 0}
            step={name === "quantity" ? 1 : "any"}
            className="w-full rounded-md border border-slate-300 px-3 py-2"
          />
        </label>
      ))}
      <button disabled={pending} className="self-end rounded-md bg-brand px-4 py-2 font-semibold text-white disabled:opacity-60">
        {pending ? "Guardando..." : "Registrar devolución"}
      </button>
      {message && <p role="status" className="sm:col-span-3">{message}</p>}
    </form>
  );
}
