"use client";
import Link from "next/link";
import { useActionState } from "react";
import { requestDemo, type State } from "@/app/actions/demo";

const inputs = [["name", "Nombre completo", "text"], ["company", "Empresa", "text"], ["email", "Correo electrónico", "email"], ["phone", "Teléfono", "tel"]];
const selects = [
  ["sector", "Sector empresarial", ["Tienda en línea", "Distribuidor", "Logística", "Comercio contraentrega", "Otro"]],
  ["monthly_orders", "Pedidos al mes (aprox.)", ["Menos de 100", "100 a 500", "501 a 2.000", "Más de 2.000"]],
] as const;
const field = "mt-1 w-full rounded-lg border border-navy/20 bg-white px-3 py-2.5 font-normal";

export default function DemoForm() {
  const [state, action, pending] = useActionState<State, FormData>(requestDemo, {});
  const v = state.values ?? {};
  const err = (k: string) => state.errors?.[k] && <span className="mt-1 block text-xs text-red-700">{state.errors[k]?.[0]}</span>;
  if (state.ok) return <p role="status" className="rounded-2xl bg-white p-8 font-bold text-navy">Recibimos tu solicitud. Gracias.</p>;

  return (
    <form key={JSON.stringify(v)} action={action} noValidate className="grid gap-4 rounded-2xl bg-white p-6 text-sm font-bold text-navy sm:grid-cols-2">
      {inputs.map(([k, label, type]) => <label key={k}>{label}<input name={k} type={type} defaultValue={v[k]} className={field} />{err(k)}</label>)}
      {selects.map(([k, label, options]) => (
        <label key={k}>{label}
          <select name={k} defaultValue={v[k] ?? ""} className={field}>
            <option value="">Selecciona</option>{options.map((o) => <option key={o}>{o}</option>)}
          </select>{err(k)}
        </label>
      ))}
      <label className="sm:col-span-2">Mensaje (opcional)<textarea name="message" rows={3} maxLength={1000} defaultValue={v.message} className={field} /></label>
      <input name="website" tabIndex={-1} autoComplete="off" aria-hidden className="hidden" />
      <label className="flex gap-2 font-normal sm:col-span-2">
        <input type="checkbox" name="consent" defaultChecked={v.consent === "on"} />
        <span>Autorizo el tratamiento de mis datos según la <Link href="/tratamiento-de-datos" className="font-bold text-brand underline">política de tratamiento</Link>.{err("consent")}</span>
      </label>
      {state.message && <p role="alert" className="text-red-700 sm:col-span-2">{state.message}</p>}
      <button disabled={pending} className="rounded-lg bg-brand py-3 text-white disabled:opacity-60 sm:col-span-2">{pending ? "Enviando…" : "Solicitar una demostración"}</button>
    </form>
  );
}
