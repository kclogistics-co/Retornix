import type { createClient } from "@/lib/supabase/client";

export type Item = { order_number: string; name: string; sku: string; variation: string; quantity: number };

export function flatten(rows: unknown[][]): { rows: unknown[][]; items: Item[] } {
  const head = (rows[0] ?? []).map((h) => String(h ?? "").trim().toUpperCase());
  const col = (n: string) => head.indexOf(n);
  if (col("PRODUCTO") < 0 || col("CANTIDAD") < 0 || col("TOTAL DE LA ORDEN") < 0) return { rows, items: [] };
  const groups = new Map<string, unknown[][]>();
  for (const row of rows.slice(1)) {
    const id = String(row[col("ID")] ?? "").trim();
    if (id) groups.set(id, [...(groups.get(id) ?? []), row]);
  }
  const items: Item[] = [];
  const flat = [...groups].map(([id, list]) => {
    const sum = (n: string) => list.reduce((t, r) => t + (Number(r[col(n)]) || 0), 0);
    const units = new Map<string, number>();
    for (const r of list) {
      const name = String(r[col("PRODUCTO")] ?? "").trim().slice(0, 160);
      if (!name) continue;
      const quantity = Number(r[col("CANTIDAD")]) || 1;
      units.set(name, (units.get(name) ?? 0) + quantity);
      items.push({ order_number: id, name, sku: String(r[col("PRODUCTO ID")] ?? ""), variation: String(r[col("VARIACION")] ?? "").slice(0, 120), quantity });
    }
    const out = [...list[0]];
    out[col("PRODUCTO")] = [...units].map(([n, q]) => `${n} x${q}`).join(", ");
    out[col("PRECIO FLETE")] = Math.round(sum("PRECIO FLETE"));
    return [...out, sum("TOTAL DE LA ORDEN"), sum("PRECIO PROVEEDOR X CANTIDAD")];
  });
  return { rows: [[...head, "VALOR DE COMPRA EN PRODUCTOS", "TOTAL EN PRECIOS DE PROVEEDOR"], ...flat], items };
}

export async function saveItems(db: ReturnType<typeof createClient>, company_id: string, items: Item[], numbers: string[]) {
  const valid = new Set(numbers);
  const mine = items.filter((x) => valid.has(x.order_number));
  if (!mine.length) return "";
  const products = new Map(mine.map((x) => [x.name, { company_id, name: x.name, sku: x.sku.slice(0, 60) }]));
  const created = await db.from("products").upsert([...products.values()], { onConflict: "company_id,name", ignoreDuplicates: true });
  if (created.error) return "No se pudieron crear los productos: " + created.error.message;
  const orders = [...new Set(mine.map((x) => x.order_number))];
  for (let i = 0; i < orders.length; i += 100) {
    const batch = orders.slice(i, i + 100);
    const removed = await db.from("order_items").delete().eq("company_id", company_id).in("order_number", batch);
    if (removed.error) return "No se pudo actualizar el detalle: " + removed.error.message;
    const rows = mine.filter((x) => batch.includes(x.order_number)).map(({ order_number, name, variation, quantity }) => ({ company_id, order_number, name, variation, quantity }));
    const added = await db.from("order_items").insert(rows);
    if (added.error) return "No se pudo guardar el detalle: " + added.error.message;
  }
  return "";
}