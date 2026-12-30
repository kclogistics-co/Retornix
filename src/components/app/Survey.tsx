"use client";
import { useEffect, useState } from "react";
import { Star } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

export function Survey({ id, support }: { id: string; support: boolean }) {
  const [saved, setSaved] = useState<{ rating: number | null; rating_comment: string } | null>(null);
  const [stars, setStars] = useState(0);
  const [comment, setComment] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    createClient().from("tickets").select("rating, rating_comment").eq("id", id).single().then(({ data }) => setSaved(data));
  }, [id]);

  async function send() {
    const { error } = await createClient().rpc("rate_ticket", { ticket: id, stars, note: comment });
    if (error) return setError("No se pudo enviar la calificación.");
    setSaved({ rating: stars, rating_comment: comment });
  }

  if (!saved) return null;
  const card = "rounded-2xl border border-slate-200 bg-white p-4 text-center shadow-sm";

  if (saved.rating) return (
    <div className={card}>
      <p className="font-bold">{support ? `Calificación del cliente: ${saved.rating} de 5` : "¡Gracias por tu opinión! 💙"}</p>
      {support && saved.rating_comment && <p className="mt-1 text-slate-500">{saved.rating_comment}</p>}
    </div>
  );
  if (support) return <p className="text-center text-xs text-slate-500">Caso resuelto. Esperando la calificación del cliente.</p>;

  return (
    <div className={card}>
      <p className="font-bold">Antes de irte, ayúdanos con una breve encuesta</p>
      <p className="text-xs text-slate-500">¿Cómo calificas nuestra atención?</p>
      <div className="mt-3 flex justify-center gap-1">
        {[1, 2, 3, 4, 5].map((n) => (
          <button key={n} onClick={() => setStars(n)} aria-label={`${n} de 5`} aria-pressed={stars === n}>
            <Star size={30} className={n <= stars ? "fill-amber-400 text-amber-400" : "text-slate-300"} />
          </button>
        ))}
      </div>
      {stars > 0 && (
        <>
          <textarea value={comment} onChange={(e) => setComment(e.target.value)} maxLength={500} rows={2} placeholder="¿Qué podemos mejorar? (opcional)" aria-label="Comentario" className="mt-3 w-full rounded-lg border border-slate-300 px-3 py-2" />
          <button onClick={send} className="mt-2 w-full rounded-lg bg-brand py-2 font-bold text-white">Enviar calificación</button>
        </>
      )}
      {error && <p role="alert" className="mt-2 text-xs text-rose-600">{error}</p>}
    </div>
  );
}
