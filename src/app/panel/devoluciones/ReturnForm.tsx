"use client";

import { useRef, useState, useTransition, type FormEvent, type ReactNode } from "react";
import { createClient } from "@/lib/supabase/client";
import { createReturn } from "./actions";
import { reasons } from "./reasons";
import { statuses } from "./statuses";

const input = "mt-2 w-full rounded-lg border border-white/10 bg-[#121A33] px-3 py-2.5 font-normal text-white [color-scheme:dark] focus:outline-2 focus:outline-[#5B8DEF]";

function Label({ text, wide, children }: { text: string; wide?: boolean; children: ReactNode }) {
  return <label className={`block text-xs font-bold ${wide ? "sm:col-span-2" : ""}`}>{text}{children}</label>;
}

export function ReturnForm({ companyId }: { companyId: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [message, setMessage] = useState("");
  const [pending, start] = useTransition();
  const today = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Bogota" }).format(new Date());

  function save(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    const file = data.get("file") as File;
    data.delete("file");
    start(async () => {
      setMessage("");
      const storage = createClient().storage.from("evidencias");
      let path = "";
      if (file.size) {
        if (file.size > 5 * 1024 * 1024) return setMessage("El archivo supera 5 MB.");
        path = `${companyId}/devoluciones/${crypto.randomUUID()}.${file.name.split(".").pop()?.toLowerCase()}`;
        const { error } = await storage.upload(path, file);
        if (error) return setMessage("No se pudo subir el archivo. Usa JPG, PNG, WEBP o PDF.");
      }
      data.set("evidence_path", path);
      const problem = await createReturn(data);
      if (problem) {
        if (path) await storage.remove([path]);
        return setMessage(problem);
      }
      form.reset();
      dialog.current?.close();
    });
  }

  return (
    <>
      <button onClick={() => dialog.current?.showModal()} className="rounded-lg bg-brand px-4 py-2 text-sm font-bold text-white">
        Registrar devolución
      </button>
      <dialog ref={dialog} className="m-auto max-h-[92vh] w-[min(40rem,95vw)] rounded-xl bg-[#121A33] p-0 text-white backdrop:bg-black/60">
        <form onSubmit={save}>
          <div className="flex items-center justify-between border-b border-white/10 px-6 py-4">
            <h2 className="text-lg font-bold">Registrar devolución</h2>
            <button type="button" aria-label="Cerrar" onClick={() => dialog.current?.close()} className="rounded-md bg-white/5 px-3 py-1">×</button>
          </div>
          <div className="grid gap-4 px-6 py-5 sm:grid-cols-2">
            <Label text="Referencia *"><input name="reference" placeholder="RT-2026-001" required maxLength={60} className={input} /></Label>
            <Label text="Fecha *"><input name="return_date" type="date" defaultValue={today} required className={input} /></Label>
            <Label text="Cliente *"><input name="customer" placeholder="Nombre del cliente" required maxLength={160} className={input} /></Label>
            <Label text="Celular *"><input name="phone" type="tel" required maxLength={18} className={input} /></Label>
            <Label text="Ciudad *"><input name="city" required maxLength={100} className={input} /></Label>
            <Label text="Producto *"><input name="product" placeholder="Producto devuelto" required maxLength={160} className={input} /></Label>
            <Label text="Motivo *">
              <select name="reason" required defaultValue="" className={input}>
                <option value="" disabled>Seleccionar</option>
                {reasons.map((r) => <option key={r}>{r}</option>)}
              </select>
            </Label>
            <Label text="Valor comercial (COP) *"><input name="value" type="number" min={0} step="any" required className={input} /></Label>
            <Label text="Estado">
              <select name="status" defaultValue="recibida" className={input}>
                {Object.entries(statuses).map(([v, t]) => <option key={v} value={v}>{t}</option>)}
              </select>
            </Label>
            <Label text="Valor recuperado (COP)"><input name="recovered" type="number" min={0} step="any" defaultValue={0} required className={input} /></Label>
            <Label text="Número de pedido (opcional)"><input name="order_number" maxLength={60} className={input} /></Label>
            <Label text="Costo de envío de regreso (COP)"><input name="return_cost" type="number" min={0} step="any" defaultValue={0} required className={input} /></Label>
            <Label text="Observaciones" wide><textarea name="notes" rows={3} maxLength={1000} placeholder="Detalle del caso..." className={input} /></Label>
            <Label text="Fotografía o evidencia" wide><input name="file" type="file" accept="image/jpeg,image/png,image/webp,application/pdf" className={input} /></Label>
          </div>
          {message && <p role="alert" className="px-6 pb-3 text-sm text-red-300">{message}</p>}
          <div className="flex justify-end gap-2 border-t border-white/10 px-6 py-4 text-sm font-bold">
            <button type="button" onClick={() => dialog.current?.close()} className="rounded-lg border border-white/15 px-4 py-2.5">Cancelar</button>
            <button disabled={pending} className="rounded-lg bg-[#5B8DEF] px-4 py-2.5 disabled:opacity-60">{pending ? "Guardando..." : "Guardar devolución"}</button>
          </div>
        </form>
      </dialog>
    </>
  );
}
