"use server";
import { createClient } from "@/lib/supabase/server";
import { summary } from "./analysis";

export async function recommend(): Promise<string> {
  const key = process.env.ANTHROPIC_API_KEY;
  if (!key) return "Pendiente de configuración: falta ANTHROPIC_API_KEY.";
  const db = await createClient();
  const { data: member } = await db.from("company_members").select("company_id").limit(1).maybeSingle();
  if (!member) return "Inicia sesión de nuevo.";
  const { data, error } = await db.from("returns").select("*").limit(1000);
  if (error || !data.length) return "No hay datos para analizar.";

  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "content-type": "application/json", "x-api-key": key, "anthropic-version": "2023-06-01" },
    body: JSON.stringify({
      model: "claude-haiku-5-5",
      max_tokens: 700,
      system: "Analizas devoluciones de una tienda colombiana. Responde en español, texto plano, máximo 5 recomendaciones cortas. Usa solo las cifras recibidas y advierte si faltan datos. No calcules tasas sin el total de envíos.",
      messages: [{ role: "user", content: JSON.stringify(summary(data)) }],
    }),
  });
  if (!res.ok) return "El proveedor de IA no respondió. Revisa la clave y el saldo.";
  const body = await res.json();
  return body.content?.find((c: { type: string }) => c.type === "text")?.text ?? "Sin respuesta.";
}
