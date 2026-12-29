"use client";
/* eslint-disable @next/next/no-img-element */
import { startTransition, useActionState, useState } from "react";
import { ChevronLeft, ChevronRight, Megaphone } from "lucide-react";
import { createBanner, deleteBanner, toggleBanner } from "./actions";
import { kinds, type Banner } from "./kinds";

const card = "rounded-xl border border-slate-200 bg-white p-4";
const cta = "inline-block rounded-md bg-blue-700 px-4 py-2 text-sm font-bold text-white";
const field = "mt-1 block w-full rounded-md border border-slate-300 px-3 py-2 font-normal";
const Action = ({ b, fallback }: { b: Banner; fallback: string }) => b.link_url ? <a href={b.link_url} target="_blank" rel="noreferrer" className={cta}>{b.button || fallback}</a> : null;

function Carousel({ items }: { items: Banner[] }) {
  const [i, setI] = useState(0);
  const b = items[i % items.length];
  const move = (step: number) => setI((i + step + items.length) % items.length);
  return (
    <div className={`${card} relative self-start`}>
      {b.image_url && <img src={b.image_url} alt={b.title} className="w-full rounded-lg object-cover" />}
      <h2 className="mt-3 text-lg font-extrabold">{b.title}</h2>
      <p className="mb-3 whitespace-pre-wrap text-sm">{b.body}</p>
      <Action b={b} fallback="Ver más" />
      {items.length > 1 && (
        <div className="mt-3 flex justify-between">
          <button onClick={() => move(-1)} aria-label="Anterior"><ChevronLeft /></button>
          <span className="text-sm">{(i % items.length) + 1} / {items.length}</span>
          <button onClick={() => move(1)} aria-label="Siguiente"><ChevronRight /></button>
        </div>
      )}
    </div>
  );
}

function Editor({ all }: { all: Banner[] }) {
  const [message, action, pending] = useActionState(createBanner, "");

  async function submit(form: FormData) {
    const file = form.get("image");
    if (file instanceof File && file.size) {
      const img = await createImageBitmap(file);
      const scale = Math.min(1, 1200 / Math.max(img.width, img.height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(img.width * scale);
      canvas.height = Math.round(img.height * scale);
      const ctx = canvas.getContext("2d")!;
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      const blob = await new Promise<Blob>((ok) => canvas.toBlob((b) => ok(b!), "image/jpeg", 0.82));
      form.set("image", new File([blob], "banner.jpg", { type: "image/jpeg" }));
    }
    action(form);
  }

  return (
    <details className={card}>
      <summary className="cursor-pointer font-bold">Administrar anuncios ({all.length})</summary>
      <form onSubmit={(e) => { e.preventDefault(); const data = new FormData(e.currentTarget); startTransition(() => submit(data)); }} className="mt-3 grid gap-3 text-sm font-bold sm:grid-cols-2">
        <label>Tipo<select name="kind" className={field}>{Object.entries(kinds).map(([v, t]) => <option key={v} value={v}>{t}</option>)}</select></label>
        <label>Título<input name="title" required maxLength={120} className={field} /></label>
        <label className="sm:col-span-2">Texto<textarea name="body" rows={3} maxLength={600} className={field} /></label>
        <label>Imagen<input name="image" type="file" accept="image/png,image/jpeg,image/webp" className={field} /></label>
        <label>Enlace (https://…)<input name="link_url" type="url" className={field} /></label>
        <label>Texto del botón<input name="button" maxLength={40} placeholder="Ver catálogo" className={field} /></label>
        <button disabled={pending} className={`${cta} self-end`}>{pending ? "Publicando…" : "Publicar"}</button>
        {message && <p role="status" className="sm:col-span-2">{message}</p>}
      </form>
      {all.map((b) => (
        <div key={b.id} className="mt-2 flex flex-wrap items-center gap-3 border-t border-slate-200 pt-2 text-sm">
          <span className="flex-1">{kinds[b.kind]} · <b>{b.title}</b>{!b.active && " (oculto)"}</span>
          <button onClick={() => toggleBanner(b.id, !b.active)} className="font-bold text-blue-600">{b.active ? "Ocultar" : "Mostrar"}</button>
          <button onClick={() => confirm(`¿Eliminar ${b.title}?`) && deleteBanner(b.id)} className="font-bold text-rose-600">Eliminar</button>
        </div>
      ))}
    </details>
  );
}

export function Board({ banners, admin }: { banners: Banner[]; admin: boolean }) {
  const by = (kind: Banner["kind"]) => banners.filter((b) => b.kind === kind && b.active);
  const slides = by("carrusel");
  return (
    <>
      {admin && <Editor all={banners} />}
      <div className={slides.length ? "grid gap-5 lg:grid-cols-[1fr_1.4fr]" : ""}>
        {slides.length > 0 && <Carousel items={slides} />}
        <div className="space-y-4">
          {by("anuncio").map((b) => (
            <div key={b.id} className={`${card} flex flex-wrap items-center gap-4`}>
              <span className="grid size-14 place-items-center rounded-full bg-blue-700 text-white"><Megaphone /></span>
              <div className="min-w-48 flex-1"><b>{b.title}</b><p className="text-sm">{b.body}</p></div>
              <Action b={b} fallback="Leer más" />
            </div>
          ))}
          {by("actualizacion").length > 0 && <h2 className="text-xl font-extrabold">Nueva actualización</h2>}
          {by("actualizacion").map((b) => (
            <article key={b.id} className={card}>
              {b.image_url && <img src={b.image_url} alt={b.title} className="w-full rounded-lg" />}
              <h3 className="mt-3 font-bold">{b.title}</h3>
              <p className="mb-3 whitespace-pre-wrap text-sm">{b.body}</p>
              <Action b={b} fallback="Ver más" />
            </article>
          ))}
          {by("proveedor").length > 0 && <h2 className="text-xl font-extrabold">Proveedores destacados de la semana</h2>}
          {by("proveedor").map((b) => (
            <div key={b.id} className={`${card} flex items-center gap-4`}>
              {b.image_url && <img src={b.image_url} alt="" className="size-12 rounded-md object-cover" />}
              <b className="flex-1">{b.title}</b>
              <Action b={b} fallback="Contactar" />
            </div>
          ))}
        </div>
      </div>
      {!banners.some((b) => b.active) && <p className={card}>Aún no hay anuncios publicados.</p>}
    </>
  );
}
