"use client";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { MessageSquareText, Send, X } from "lucide-react";
import { answers, welcome } from "@/config/assistant";

type Msg = { role: "user" | "assistant"; content: string };
const greeting = "Hola, quiero información sobre RETORNIX.";

export default function Assistant({ ai, whatsapp }: { ai: boolean; whatsapp: string }) {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Msg[]>([]);
  const [text, setText] = useState("");
  const [typing, setTyping] = useState(false);
  const end = useRef<HTMLDivElement>(null);

  useEffect(() => {
    try { setMessages(JSON.parse(sessionStorage.getItem("retornix-chat") ?? "[]")); } catch {}
  }, []);
  useEffect(() => { end.current?.scrollIntoView(); }, [messages, typing, open]);

  const save = (m: Msg[]) => {
    setMessages(m);
    try { sessionStorage.setItem("retornix-chat", JSON.stringify(m)); } catch {}
  };

  async function send(content: string) {
    if (!content.trim() || typing) return;
    const next: Msg[] = [...messages, { role: "user", content: content.trim() }];
    save(next); setText(""); setTyping(true);
    let reply = "No pude responder. Inténtalo de nuevo.";
    try {
      const res = await fetch("/api/chat", { method: "POST", body: JSON.stringify({ messages: next.slice(-11) }) });
      reply = (await res.json()).reply ?? reply;
    } catch {}
    save([...next, { role: "assistant", content: reply }]); setTyping(false);
  }

  return (
    <div className="fixed bottom-4 right-4 z-[60] flex flex-col items-end gap-3">
      {open && (
        <div role="dialog" aria-label="Chat con Nico" className="flex h-[min(34rem,70vh)] w-[min(23rem,calc(100vw-2rem))] flex-col overflow-hidden rounded-2xl border border-navy/10 bg-white text-navy shadow-2xl">
          <div className="flex items-center justify-between bg-navy p-4 text-white">
            <div className="flex items-center gap-3"><img src="/soporte.svg" alt="" width={40} height={40} /><p className="font-extrabold">Nico</p></div>
            <button onClick={() => setOpen(false)} aria-label="Cerrar"><X /></button>
          </div>
          <div className="flex-1 space-y-3 overflow-y-auto p-4 text-sm" aria-live="polite">
            <p className="rounded-xl bg-soft p-3">{welcome}</p>
            {messages.map((m, i) => <p key={i} className={`w-fit max-w-[85%] whitespace-pre-wrap rounded-xl p-3 ${m.role === "user" ? "ml-auto bg-brand text-white" : "bg-soft"}`}>{m.content}</p>)}
            {typing && <p className="animate-pulse text-muted">Escribiendo…</p>}
            <div className="flex flex-wrap gap-2">{answers.map((x) => <button key={x.q} onClick={() => send(x.q)} className="rounded-full border border-brand/30 px-3 py-1.5 text-xs font-bold text-brand">{x.q}</button>)}</div>
            <div ref={end} />
          </div>
          <form onSubmit={(e) => { e.preventDefault(); send(text); }} className="flex gap-2 border-t border-navy/10 p-3">
            <input value={text} onChange={(e) => setText(e.target.value)} maxLength={500} placeholder="Escribe tu pregunta" aria-label="Tu pregunta" className="min-w-0 flex-1 rounded-lg border border-navy/20 px-3 py-2 text-base" />
            <button aria-label="Enviar" className="rounded-lg bg-brand px-3 text-white"><Send size={18} /></button>
          </form>
          {ai && <p className="px-3 pb-2 text-[11px] text-muted">Tus mensajes se procesan con un proveedor de IA. No escribas datos personales.</p>}
        </div>
      )}
      {whatsapp && (
        <a href={`https://wa.me/${whatsapp}?text=${encodeURIComponent(greeting)}`} target="_blank" rel="noopener noreferrer" aria-label="Escribir por WhatsApp" className="size-14 overflow-hidden rounded-full shadow-xl transition hover:scale-105">
          <Image src="/integrations/whatsapp.png" alt="" width={56} height={56} className="size-full object-cover" />
        </a>
      )}
      <button onClick={() => setOpen(!open)} aria-label="Abrir asistente" aria-expanded={open} className="grid size-14 place-items-center rounded-full bg-brand text-white shadow-xl ring-2 ring-teal transition hover:scale-105">{open ? <X size={28} /> : <MessageSquareText size={28} />}</button>
    </div>
  );
}
