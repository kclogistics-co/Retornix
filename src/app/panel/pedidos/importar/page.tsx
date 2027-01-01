"use client";
import { useState } from "react";
import { readSheet } from "read-excel-file/browser";
import { flatten, saveItems } from "./items";
import { createClient } from "@/lib/supabase/client";

type Order = { number: string; customer: string; product: string; carrier: string; total: number; status: string; created_at?: string; carrier_state?: string; supplier_cost?: number; guide?: string; shipping_cost?: number; phone?: string; city?: string; address?: string };

function parse(rows: unknown[][]) {
  const head = (rows[0] ?? []).map((h) => String(h ?? "").trim().toUpperCase());
  const col = (name: string) => head.indexOf(name);
  const need = ["ID", "FECHA", "NOMBRE CLIENTE", "ESTATUS", "TRANSPORTADORA", "VALOR DE COMPRA EN PRODUCTOS"];
  if (need.some((n) => col(n) < 0)) return null;
  const orders = new Map<string, Order>();
  let skipped = 0;
  for (const row of rows.slice(1)) {
    const get = (name: string) => String(row[col(name)] ?? "").trim();
    const number = get("ID");
    const state = get("ESTATUS").toUpperCase();
    if (!number || !get("NOMBRE CLIENTE") || state === "CANCELADO") { skipped++; continue; }
    const status = state === "ENTREGADO" ? "entregado" : state.startsWith("DEVOLUCION") ? "devuelto" : state === "NOVEDAD" ? "no_entregado"
      : ["GUIA_GENERADA", "EN PROCESAMIENTO", "PENDIENTE", "PENDIENTE CONFIRMACION"].includes(state) ? "pendiente" : "en_camino";
    const item = col("PRODUCTO") >= 0 ? get("PRODUCTO") : "";
    const previous = orders.get(number);
    if (previous) {
      if (item && !previous.product.includes(item)) previous.product = `${previous.product}, ${item}`.slice(0, 160);
      continue;
    }
    const [day, month, year] = get("FECHA").split("-");
    orders.set(number, {
      number,
      customer: get("NOMBRE CLIENTE").slice(0, 160),
      product: (item || "Pedido Dropi").slice(0, 160),
      carrier: get("TRANSPORTADORA").slice(0, 100),
      total: Math.max(Number(row[col("VALOR DE COMPRA EN PRODUCTOS")]) || 0, 0),
      status,
      ...(get("N\u00daMERO GUIA") && { guide: get("N\u00daMERO GUIA").slice(0, 60) }),
      carrier_state: state,
      ...(get("TOTAL EN PRECIOS DE PROVEEDOR") && { supplier_cost: Number(row[col("TOTAL EN PRECIOS DE PROVEEDOR")]) || 0 }),
      shipping_cost: col("PRECIO FLETE") >= 0 ? Math.max(Number(row[col("PRECIO FLETE")]) || 0, 0) : 0,
      ...(get("TEL\u00c9FONO") && { phone: get("TEL\u00c9FONO").slice(0, 18) }),
      ...(get("CIUDAD DESTINO") && { city: get("CIUDAD DESTINO").slice(0, 100) }),
      ...(get("DIRECCION") && { address: get("DIRECCION").slice(0, 200) }),
      ...(year?.length === 4 && { created_at: `${year}-${month}-${day}T12:00:00-05:00` }),
    });
  }
  return { orders: [...orders.values()], skipped };
}

async function upload(file: File) {
  const { rows, items } = flatten((await readSheet(file)) as unknown[][]);
  const result = parse(rows);
  if (!result) return "Este archivo no es el reporte de \u00f3rdenes de Dropi.";
  const db = createClient();
  const { data: member } = await db.from("company_members").select("company_id").limit(1).maybeSingle();
  if (!member) return "Tu usuario no tiene una empresa creada.";
  const company_id = member.company_id;

  for (let i = 0; i < result.orders.length; i += 200) {
    const batch = result.orders.slice(i, i + 200);
    const { error } = await db.from("orders").upsert(batch.map((o) => ({ ...o, company_id })), { onConflict: "company_id,number", ignoreDuplicates: true, defaultToNull: false });
    if (error) return "No se pudo importar: " + error.message;
    for (const status of new Set(batch.map((o) => o.status))) {
      const numbers = batch.filter((o) => o.status === status).map((o) => o.number);
      const update = await db.from("orders").update({ status }).eq("company_id", company_id).in("number", numbers);
      if (update.error) return "No se pudieron actualizar los estados: " + update.error.message;
    }
  }
  for (let i = 0; i < result.orders.length; i += 20) {
    const saved = await Promise.all(result.orders.slice(i, i + 20).map(({ number, carrier_state, supplier_cost, guide, shipping_cost, phone, city, address, product }) =>
      db.from("orders").update({ carrier_state, supplier_cost, guide, shipping_cost, phone, city, address, ...(product !== "Pedido Dropi" && { product }) }).eq("company_id", company_id).eq("number", number)));
    const failed = saved.find((r) => r.error);
    if (failed?.error) return "No se pudieron guardar los datos de env\u00edo: " + failed.error.message;
  }
  const problem = await saveItems(db, company_id, items, result.orders.map((o) => o.number));
  if (problem) return problem;
  const returned = result.orders.filter((o) => o.status === "devuelto").length;
  return `Listo: ${result.orders.length} pedidos cargados, ${returned} devueltos y ${result.skipped} omitidos.`;
}

export default function Page() {
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function pick(input: HTMLInputElement) {
    const file = input.files?.[0];
    if (!file) return;
    setBusy(true);
    setMessage("Importando...");
    try {
      setMessage(await upload(file));
    } catch {
      setMessage("No se pudo leer el archivo. Debe ser el Excel descargado de Dropi.");
    }
    setBusy(false);
    input.value = "";
  }

  return (
    <div className="mx-auto max-w-lg rounded-xl border border-slate-200 bg-white p-6 text-sm">
      <h1 className="text-xl font-bold">Importar desde Dropi</h1>
      <p className="mt-2 text-slate-600">En Dropi descarga &laquo;&Oacute;rdenes (Una orden por fila)&raquo; y sube aqu&iacute; el archivo sin modificarlo.</p>
      <input type="file" accept=".xlsx" disabled={busy} onChange={(e) => pick(e.target)} aria-label="Archivo de Dropi" className="mt-4 block w-full rounded-lg border border-slate-300 p-2" />
      {message && <p role="status" className="mt-3 font-bold">{message}</p>}
    </div>
  );
}