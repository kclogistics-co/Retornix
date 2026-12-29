"use client";
import { useActionState } from "react";
import { newOrder } from "./newOrderAction";

const inputs = [["number", "Número de pedido"], ["customer", "Cliente"], ["phone", "Celular"], ["address", "Dirección"], ["city", "Ciudad"], ["product", "Producto y tallas"], ["carrier", "Transportadora"], ["total", "Valor"]];

export function NewOrder() {
  const [message, action, pending] = useActionState(newOrder, "");
  return (
    <form action={action} className="grid gap-3 rounded-lg border border-slate-200 bg-white p-4 text-sm font-semibold sm:grid-cols-4">
      {inputs.map(([k, t]) => (
        <label key={k}>{t}<input name={k} type={k === "total" ? "number" : "text"} min={k === "total" ? 0 : undefined} required={k !== "carrier"} className="mt-1 block w-full rounded-md border border-slate-300 px-3 py-2 font-normal" /></label>
      ))}
      <button disabled={pending} className="rounded-md bg-blue-700 py-2 font-bold text-white disabled:opacity-50 sm:col-span-4">{pending ? "Guardando…" : "Crear pedido"}</button>
      {message && <p role="status" className="sm:col-span-4">{message}</p>}
    </form>
  );
}
