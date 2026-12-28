export type Row = { reason: string; product: string; phone: string; customer: string; city: string; carrier?: string; return_cost: number };

export function count(rows: Row[], key: (r: Row) => string) {
  const m = new Map<string, number>();
  for (const r of rows) { const k = key(r); if (k) m.set(k, (m.get(k) ?? 0) + 1); }
  return [...m].sort((a, b) => b[1] - a[1]).slice(0, 5);
}

// Solo cifras agregadas: ni nombres ni celulares salen hacia el proveedor de IA.
export function summary(rows: Row[]) {
  return {
    total: rows.length,
    sin_motivo_confirmado: rows.filter((r) => r.reason === "Otro").length,
    sin_costo_de_envio: rows.filter((r) => !Number(r.return_cost)).length,
    motivos: count(rows, (r) => r.reason),
    productos: count(rows, (r) => r.product.replace(/ x\d+$/, "")),
    transportadoras: count(rows, (r) => r.carrier ?? ""),
    ciudades: count(rows, (r) => r.city),
  };
}
