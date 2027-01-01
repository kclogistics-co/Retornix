"use client";
import { useState, type ReactNode } from "react";
import { updateProduct } from "./actions";

const input = "w-full rounded-lg border border-slate-300 bg-white px-2 py-1 text-xs";

export function ProductEdit({ id, category, stock, children }: { id: string; category: string; stock: number; children: ReactNode }) {
  const [image, setImage] = useState("");
  const [message, setMessage] = useState("");

  async function pick(file?: File) {
    if (!file) return;
    const img = await createImageBitmap(file);
    const scale = Math.min(1, 500 / Math.max(img.width, img.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(img.width * scale);
    canvas.height = Math.round(img.height * scale);
    const ctx = canvas.getContext("2d")!;
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    setImage(canvas.toDataURL("image/jpeg", 0.8));
  }

  return (
    <details>
      <summary className="cursor-pointer rounded-lg bg-brand px-3 py-1.5 text-center text-xs font-bold text-white">Editar producto</summary>
      <form action={async (data) => setMessage(await updateProduct(data))} className="mt-2 space-y-2">
        <input type="hidden" name="id" value={id} />
        <input type="hidden" name="image" value={image} />
        <label className="block text-xs text-slate-500">Foto<input type="file" accept="image/png,image/jpeg,image/webp" onChange={(e) => pick(e.target.files?.[0])} className={input} /></label>
        <label className="block text-xs text-slate-500">Categor&iacute;a<input name="category" maxLength={60} defaultValue={category} className={input} /></label>
        <label className="block text-xs text-slate-500">Stock<input name="stock" type="number" min={0} defaultValue={stock} className={input} /></label>
        <button className="w-full rounded-lg border border-slate-300 py-1.5 text-xs font-bold">Guardar cambios</button>
        {message && <p role="status" className="text-xs font-bold">{message}</p>}
      </form>
      <div className="mt-2 text-center">{children}</div>
    </details>
  );
}