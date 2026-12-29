"use client";

import Image from "next/image";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { ChevronRight, Home, MessageSquare, MessageSquareText, Send, Ticket, X } from "lucide-react";
import { answers, welcome } from "@/config/assistant";
import { createClient } from "@/lib/supabase/client";
import { TicketChat } from "./TicketChat";

const topics = [
  ["Soy nuevo", "Primero crea tu empresa en Pedidos. Después registra tus pedidos y, cuando algo vuelva, la devolución."],
  ["Pedidos", "En la sección Pedidos puedes registrar, buscar, filtrar y cambiar el estado de cada pedido."],
  ["Devoluciones", "Entra a Devoluciones y pulsa Registrar devolución. Puedes adjuntar una foto o un PDF de hasta 5 MB."],
  ["Reclamaciones", "En Reclamaciones escribe el número del pedido y el valor reclamado. Luego podrás subir las evidencias."],
  ["Transportadoras y envíos", "En la sección Transportadoras puedes revisar su desempeño con la información que tengas registrada."],
  ["Integraciones", "Todavía no hay conexiones automáticas. En Integraciones verás qué requiere cada una."],
  ["Planes y facturación", "Los planes y precios aún no son definitivos. Abre un ticket si tienes una pregunta."],
];
const keywords = [["devolu", "Devoluciones"], ["reclam", "Reclamaciones"], ["pedido", "Pedidos"], ["transport", "Transportadoras y envíos"]];
const whatsapp = (process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "").replace(/\D/g, "");
type Msg = { role: "user" | "assistant"; content: string };
const chip = "rounded-full border border-brand/30 bg-white px-4 py-2 text-brand";
const statusNames: Record<string, string> = { abierto: "Abierto", en_proceso: "En proceso", resuelto: "Resuelto" };
const input = "mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2";
const card = "rounded-xl border border-slate-200 bg-white p-4 shadow-sm";
const tabs = [["inicio", "Inicio", Home], ["mensajes", "Mensajes", MessageSquare], ["tickets", "Tickets", Ticket]] as const;

type Row = { id: string; subject: string; status: string };

export function SupportButton({ ai }: { ai: boolean }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [ticket, setTicket] = useState("");
  const [tab, setTab] = useState<"inicio" | "mensajes" | "tickets">("inicio");
  const [name, setName] = useState("");
  const [rows, setRows] = useState<Row[]>([]);
  const [topic, setTopic] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  const [chat, setChat] = useState<Msg[]>([]);
  const [text, setText] = useState("");
  const [typing, setTyping] = useState(false);

  async function ask(content: string) {
    const question = content.trim();
    if (!question || typing) return;
    const next: Msg[] = [...chat, { role: "user", content: question }];
    setChat(next);
    setText("");
    const known = topics.find(([t]) => t === question) ?? (answers.some((a) => a.q === question) ? undefined : topics.find(([t]) => t === keywords.find(([k]) => question.toLowerCase().includes(k))?.[1]));
    let reply = known?.[1] ?? "No pude responder. Inténtalo de nuevo.";
    if (!known) {
      setTyping(true);
      try {
        const res = await fetch("/api/chat", { method: "POST", body: JSON.stringify({ messages: next.slice(-11) }) });
        reply = (await res.json()).reply ?? reply;
      } catch {}
      setTyping(false);
    }
    setChat([...next, { role: "assistant", content: reply }]);
  }

  async function load() {
    const db = createClient();
    const { data } = await db.auth.getUser();
    setName(data.user?.user_metadata.firstName ?? data.user?.email?.split("@")[0] ?? "");
    const list = await db.from("tickets").select("id, subject, status").order("created_at", { ascending: false }).limit(5);
    setRows(list.data ?? []);
  }

  async function send(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    const file = data.get("photo") as File;
    if (file.size > 5 * 1024 * 1024) return setMessage("El archivo supera 5 MB.");
    setBusy(true);
    setMessage("Enviando...");
    try {
      const db = createClient();
      let photo_path = "";
      if (file.size) {
        const { data: auth } = await db.auth.getUser();
        photo_path = `${auth.user?.id}/${crypto.randomUUID()}.${file.name.split(".").pop()?.toLowerCase()}`;
        const { error } = await db.storage.from("soporte").upload(photo_path, file);
        if (error) return setMessage("No se pudo subir el archivo. Usa JPG, PNG, WEBP o PDF.");
      }
      const { error } = await db.from("tickets").insert({
        kind: data.get("kind"),
        subject: String(data.get("subject")).trim(),
        message: String(data.get("message")).trim(),
        photo_path,
      });
      if (error) return setMessage("No se pudo enviar. Revisa los datos.");
      form.reset();
      setMessage("Ticket enviado. Verás la respuesta en Tickets.");
      await load();
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      {open && (
        <section aria-label="Centro de ayuda" className="fixed bottom-24 right-3 z-[110] flex h-[min(36rem,calc(100dvh-7rem))] w-[min(24rem,calc(100vw-1.5rem))] flex-col overflow-hidden rounded-2xl bg-soft text-sm text-slate-900 shadow-2xl">
          <header className={`bg-navy px-5 text-white ${tab === "inicio" ? "pb-10 pt-5" : "py-4"}`}>
            <div className="flex items-center justify-between">
              <Image src="/brand/logo-blanco.png" alt="RETORNIX" width={130} height={25} />
              <button onClick={() => setOpen(false)} aria-label="Cerrar"><X size={20} /></button>
            </div>
            {tab === "inicio" && <h2 className="mt-8 text-2xl font-extrabold">Hola {name}<span className="block text-teal">¿Cómo podemos ayudarte?</span></h2>}
          </header>

          {ticket ? <TicketChat key={ticket} id={ticket} onBack={() => { setTicket(""); load(); }} /> : <>
          <div className="flex-1 space-y-3 overflow-y-auto p-4">
            {tab === "inicio" && (
              <>
                {rows[0] && (
                  <button onClick={() => { setTab("tickets"); setTicket(rows[0].id); }} className={`block w-full text-left ${card}`}>
                    <strong>Ticket reciente</strong>
                    <span className="mt-1 block">{rows[0].subject}</span>
                    <span className="text-slate-500">{statusNames[rows[0].status]}</span>
                  </button>
                )}
                <button onClick={() => setTab("mensajes")} className={`flex w-full items-center justify-between text-left font-bold ${card}`}>
                  Envíanos un mensaje <ChevronRight className="text-brand" size={20} />
                </button>
              </>
            )}

            {tab === "mensajes" && (
              <>
                <div className="flex items-center gap-2 font-bold"><img src="/soporte.svg" alt="" width={36} height={36} />Nico</div>
                <p className="rounded-xl bg-white px-4 py-3 shadow-sm">{welcome}</p>
                {ai && <p className="text-xs text-slate-500">Respuestas con IA. No escribas datos personales.</p>}
                <div className="flex flex-wrap gap-2">
                  {answers.map((a) => <button key={a.q} onClick={() => ask(a.q)} className={chip}>{a.q}</button>)}
                  {topics.filter(([t]) => !keywords.some(([, name]) => name === t)).map(([t]) => <button key={t} onClick={() => { setTopic(t); ask(t); }} className={chip}>{t}</button>)}
                </div>
                <div aria-live="polite" className="space-y-2">
                  {chat.map((m, i) => (
                    <p key={i} ref={i === chat.length - 1 ? (el) => el?.scrollIntoView({ block: "nearest" }) : undefined} className={`w-fit max-w-[85%] whitespace-pre-wrap rounded-xl px-4 py-3 shadow-sm ${m.role === "user" ? "ml-auto bg-brand text-white" : "bg-white"}`}>{m.content}</p>
                  ))}
                  {typing && <p className="text-slate-500">Escribiendo...</p>}
                </div>
                <button onClick={() => setTab("tickets")} className="w-full rounded-lg border border-brand py-2 font-bold text-brand">Hablar con el equipo</button>
              </>
            )}

            {tab === "tickets" && (
              <>
                <form onSubmit={send} className={`space-y-3 ${card}`}>
                  <label className="block">Tipo
                    <select name="kind" className={input}><option>Ayuda</option><option>Consulta</option><option>Problema</option></select>
                  </label>
                  <label className="block">Asunto<input key={topic} name="subject" defaultValue={topic} required maxLength={150} className={input} /></label>
                  <label className="block">Cuéntanos qué pasa<textarea name="message" required maxLength={2000} rows={3} className={input} /></label>
                  <label className="block">Foto o evidencia<input name="photo" type="file" accept="image/jpeg,image/png,image/webp,application/pdf" className={input} /></label>
                  {message && <p role="status">{message}</p>}
                  <button disabled={busy} className="w-full rounded-lg bg-brand py-2.5 font-bold text-white disabled:opacity-60">Enviar</button>
                </form>
                {rows.map((r) => (
                  <button key={r.id} onClick={() => setTicket(r.id)} className={`block w-full text-left ${card}`}>
                    <strong>{r.subject}</strong>
                    <span className="block text-slate-500">{statusNames[r.status]}</span>
                  </button>
                ))}
              </>
            )}
          </div>

          {tab === "mensajes" && (
            <form onSubmit={(e) => { e.preventDefault(); ask(text); }} className="flex gap-2 border-t border-slate-200 bg-white p-3">
              <input value={text} onChange={(e) => setText(e.target.value)} maxLength={500} placeholder="Escribe tu pregunta" aria-label="Tu pregunta" className="min-w-0 flex-1 rounded-lg border border-slate-300 px-3 py-2" />
              <button aria-label="Enviar" className="rounded-lg bg-brand px-3 text-white"><Send size={18} /></button>
            </form>
          )}

          </>}

          <nav className="grid grid-cols-3 border-t border-slate-200 bg-white">
            {tabs.map(([id, text, Icon]) => (
              <button key={id} onClick={() => { setTicket(""); setTab(id); }} aria-current={tab === id} className={`flex flex-col items-center gap-1 py-3 ${tab === id ? "font-bold text-brand" : "text-slate-500"}`}>
                <Icon size={20} aria-hidden />
                {text}
              </button>
            ))}
          </nav>
        </section>
      )}
      {whatsapp && !open && (
        <a href={`https://wa.me/${whatsapp}?text=${encodeURIComponent("Hola, necesito ayuda con RETORNIX.")}`} target="_blank" rel="noopener noreferrer" aria-label="Escribir por WhatsApp" className="fixed bottom-[5.5rem] right-5 z-[110] size-14 overflow-hidden rounded-full shadow-lg">
          <Image src="/integrations/whatsapp.png" alt="" width={56} height={56} className="size-full object-cover" />
        </a>
      )}
      <button
        onClick={() => { if (!open) load(); setOpen(!open); }}
        aria-label={open ? "Cerrar ayuda" : "Abrir ayuda"}
        aria-expanded={open}
        className="fixed bottom-5 right-5 z-[110] grid size-14 place-items-center rounded-full bg-brand text-white shadow-lg ring-2 ring-teal"
      >
        {open ? <X size={28} aria-hidden /> : <MessageSquareText size={28} aria-hidden />}
      </button>
    </>
  );
}
