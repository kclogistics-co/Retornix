"use client";

import { startTransition, useActionState, type FormEvent } from "react";
import { createCompany, createOrder } from "./actions";

const input = "w-full rounded-md border border-slate-300 bg-white px-3 py-2";
const button = "rounded-md bg-brand px-4 py-2 font-semibold text-white disabled:opacity-60";

function useForm(serverAction: (state: string, data: FormData) => Promise<string>) {
  const [message, action, pending] = useActionState(serverAction, "");
  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    startTransition(() => action(data));
  };
  return { message, pending, onSubmit };
}

export function CompanyForm() {
  const { message, pending, onSubmit } = useForm(createCompany);
  return (
    <form onSubmit={onSubmit} className="max-w-md space-y-3 text-sm">
      <p>Crea tu empresa para empezar a registrar pedidos.</p>
      <input name="name" aria-label="Nombre de la empresa" placeholder="Nombre de la empresa" required maxLength={120} className={input} />
      {message && <p role="alert" className="text-red-600">{message}</p>}
      <button disabled={pending} className={button}>Crear empresa</button>
    </form>
  );
}

const fields = [["number", "Número de pedido"], ["customer", "Cliente"], ["product", "Producto"], ["carrier", "Transportadora"], ["total", "Valor en pesos"]];

export function OrderForm() {
  const { message, pending, onSubmit } = useForm(createOrder);
  return (
    <form onSubmit={onSubmit} className="grid gap-3 rounded-lg border border-slate-200 bg-white p-4 text-sm sm:grid-cols-3">
      {fields.map(([name, label]) => (
        <label key={name}>
          {label}
          <input name={name} required={name !== "carrier"} type={name === "total" ? "number" : "text"} min={0} step="any" className={input} />
        </label>
      ))}
      <button disabled={pending} className={`${button} self-end`}>{pending ? "Guardando..." : "Crear pedido"}</button>
      {message && <p role="status" className="sm:col-span-3">{message}</p>}
    </form>
  );
}
