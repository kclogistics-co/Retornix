import { z } from "zod";
import { answers } from "@/config/assistant";

const schema = z.object({
  messages: z.array(z.object({ role: z.enum(["user", "assistant"]), content: z.string().min(1).max(1500) })).min(1).max(12),
});
const facts = answers.map((x) => `${x.q} ${x.a}`).join("\n");
const system = `Eres el Asistente RETORNIX, en español de Colombia. Responde breve y solo con estos datos:\n${facts}\nSi no está en los datos, dilo y sugiere el formulario de demostración. No inventes funciones, precios, clientes ni plazos. No pidas datos personales.`;

// Freno básico por visitante. Se reinicia con el servidor.
const hits = new Map<string, number[]>();

const basic = (text: string) => {
  const t = text.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  const match = answers.find((x) => x.q === text) ?? [...answers].reverse().find((x) => x.keys.some((k) => t.includes(k)));
  return match?.a ?? "No tengo esa información. Puedes dejar tu consulta en el formulario de demostración.";
};

export async function POST(request: Request) {
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return Response.json({ reply: "No pude leer el mensaje." }, { status: 400 });

  const ip = request.headers.get("x-forwarded-for") ?? "local";
  const recent = (hits.get(ip) ?? []).filter((t) => Date.now() - t < 60_000);
  if (recent.length >= 8) return Response.json({ reply: "Espera un minuto antes de seguir preguntando." }, { status: 429 });
  hits.set(ip, [...recent, Date.now()]);

  let { messages } = parsed.data;
  while (messages.length > 1 && messages[0].role !== "user") messages = messages.slice(1);
  const last = messages[messages.length - 1].content;
  const key = process.env.ANTHROPIC_API_KEY;
  if (!key) return Response.json({ reply: basic(last) });

  try {
    const res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: { "content-type": "application/json", "x-api-key": key, "anthropic-version": "2023-06-01" },
      body: JSON.stringify({ model: "claude-haiku-5-5", max_tokens: 400, system, messages }),
    });
    if (!res.ok) throw new Error(String(res.status));
    const data = await res.json();
    const reply = data.content?.find((c: { type: string }) => c.type === "text")?.text;
    return Response.json({ reply: reply ?? basic(last) });
  } catch (error) {
    console.error("chat", error);
    return Response.json({ reply: basic(last) });
  }
}
