"use client";
import { useState } from "react";
import { saveProduct } from "./actions";

const input = "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm";

export function ProductForm() {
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
    <details className="rounded-2xl border border-slate-200 bg-white p-4">
      <summary className="cursor-pointer text-sm font-bold text-brand">Agregar producto</summary>
      <form action={async (data) => setMessage(await saveProduct(data))} className="mt-4 grid gap-3 sm:grid-cols-2">
        <input name="name" required maxLength={160} placeholder="Nombre del producto (igual que en Dropi)" aria-label="Nombre" className={input} />
        <input name="sku" maxLength={60} placeholder="SKU" aria-label="SKU" className={input} />
        <input name="category" maxLength={60} placeholder="Categor&iacute;a" aria-label="Categoria" className={input} />
        <input name="stock" type="number" min={0} placeholder="Stock" aria-label="Stock" className={input} />
        <input type="file" accept="image/png,image/jpeg,image/webp" onChange={(e) => pick(e.target.files?.[0])} aria-label="Foto" className={input} />
        <input type="hidden" name="image" value={image} />
        <button className="rounded-lg bg-brand px-4 py-2 text-sm font-bold text-white">Guardar</button>
        {message && <p role="status" className="text-sm font-bold sm:col-span-2">{message}</p>}
      </form>
    </details>
  );
}