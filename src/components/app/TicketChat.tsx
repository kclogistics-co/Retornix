"use client";
import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { ArrowLeft, Check, Send } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { Survey } from "./Survey";

type Message = { id: number; from_support: boolean; body: string; created_at: string };
type Ticket = { subject: string; message: string; email: string; status: string; assigned_to: string; photo_path: string; created_at: string };
const names: Record<string, string> = { abierto: "Abierto", en_proceso: "En proceso", resuelto: "Resuelto" };
const time = (d: string) => new Date(d).toLocaleString("es-CO", { timeZone: "America/Bogota", day: "2-digit", month: "short", hour: "numeric", minute: "2-digit" });

export function TicketChat({ id, onBack }: { id: string; onBack: () => void }) {
  const [ticket, setTicket] = useState<Ticket | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [support, setSupport] = useState(false);
  const [photo, setPhoto] = useState("");
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const end = useRef<HTMLDivElement>(null);

  const load = useCallback(async () => {
    const db = createClient();
    const [auth, t, m] = await Promise.all([
      db.auth.getUser(),
      db.from("tickets").select("subject, message, email, status, assigned_to, photo_path, created_at").eq("id", id).single(),
      db.from("ticket_messages").select("id, from_support, body, created_at").eq("ticket_id", id).order("id"),
    ]);
    if (t.error || m.error) return setError("No se pudo cargar la conversación.");
    setSupport(["superadmin", "support"].includes(String(auth.data.user?.app_metadata.role)));
    setTicket(t.data as Ticket);
    setMessages(m.data as Message[]);
  }, [id]);

  useEffect(() => {
    load();
    const timer = setInterval(load, 5000);
    return () => clearInterval(timer);
  }, [load]);
  useEffect(() => { end.current?.scrollIntoView({ block: "nearest" }); }, [messages.length, ticket?.status]);

  useEffect(() => {
    if (ticket?.photo_path) createClient().storage.from("soporte").createSignedUrl(ticket.photo_path, 3600).then(({ data }) => setPhoto(data?.signedUrl ?? ""));
  }, [ticket?.photo_path]);

  async function send(e: FormEvent) {
    e.preventDefault();
    const body = text.trim();
    if (!body || busy) return;
    setBusy(true);
    const { error } = await createClient().from("ticket_messages").insert({ ticket_id: id, body });
    setBusy(false);
    if (error) return setError("No se pudo enviar.");
    setText(""); setError("");
    load();
  }

  async function resolve() {
    const { error } = await createClient().from("tickets").update({ status: "resuelto" }).eq("id", id);
    if (error) return setError("No se pudo actualizar.");
    load();
  }

  const Bubble = ({ mine, who, body, at }: { mine: boolean; who: string; body: string; at: string }) => (
    <div className={`w-fit max-w-[85%] rounded-2xl px-4 py-2.5 shadow-sm ${mine ? "ml-auto rounded-br-sm bg-brand text-white" : "rounded-bl-sm bg-white"}`}>
      {!mine && <p className="text-xs font-bold text-brand">{who}</p>}
      <p className="whitespace-pre-wrap break-words">{body}</p>
      <p className={`mt-1 text-right text-[11px] ${mine ? "text-white/70" : "text-slate-400"}`}>{time(at)}</p>
    </div>
  );
  const agent = ticket?.assigned_to || "Soporte RETORNIX";

  return (
    <>
      <div className="flex items-center gap-3 border-b border-slate-200 bg-white px-4 py-3">
        <button onClick={onBack} aria-label="Volver"><ArrowLeft size={20} /></button>
        <div className="min-w-0 flex-1">
          <p className="truncate font-bold">{ticket?.subject ?? "Cargando…"}</p>
          <p className="truncate text-xs text-slate-500">{ticket && `${names[ticket.status]} · ${support ? ticket.email : agent}`}</p>
        </div>
        {support && ticket && ticket.status !== "resuelto" && <button onClick={resolve} className="flex items-center gap-1 rounded-lg border border-slate-300 px-2 py-1 text-xs font-bold"><Check size={14} /> Resolver</button>}
      </div>
      <div className="flex-1 space-y-3 overflow-y-auto p-4" aria-live="polite">
        {ticket && <Bubble mine={!support} who={ticket.email} body={ticket.message} at={ticket.created_at} />}
        {photo && <a href={photo} target="_blank" rel="noreferrer" className="block text-center text-xs font-bold text-brand underline">Ver evidencia adjunta</a>}
        {messages.map((m) => <Bubble key={m.id} mine={m.from_support === support} who={m.from_support ? agent : ticket?.email ?? "Usuario"} body={m.body} at={m.created_at} />)}
        {ticket?.status === "resuelto" && <Survey id={id} support={support} />}
        {error && <p role="alert" className="text-center text-xs text-rose-600">{error}</p>}
        <div ref={end} />
      </div>
      <form onSubmit={send} className="flex gap-2 border-t border-slate-200 bg-white p-3">
        <input value={text} onChange={(e) => setText(e.target.value)} maxLength={2000} placeholder="Escribe un mensaje" aria-label="Mensaje" className="min-w-0 flex-1 rounded-full border border-slate-300 px-4 py-2" />
        <button disabled={busy} aria-label="Enviar" className="rounded-full bg-brand p-2.5 text-white disabled:opacity-50"><Send size={18} /></button>
      </form>
    </>
  );
}
