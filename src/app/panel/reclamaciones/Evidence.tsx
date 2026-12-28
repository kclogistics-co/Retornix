"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

type File_ = { id: string; name: string; path: string; url?: string };

export function Evidence({ companyId, claimId, files }: { companyId: string; claimId: string; files: File_[] }) {
  const router = useRouter();
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function upload(file: File) {
    if (file.size > 5 * 1024 * 1024) return setMessage("El archivo supera 5 MB.");
    setBusy(true);
    setMessage("Subiendo...");
    const db = createClient();
    const path = `${companyId}/${claimId}/${crypto.randomUUID()}.${file.name.split(".").pop()?.toLowerCase()}`;
    const { error } = await db.storage.from("evidencias").upload(path, file);
    if (error) {
      setMessage("No se pudo subir. Usa JPG, PNG, WEBP o PDF.");
    } else {
      const saved = await db.from("claim_evidence").insert({ company_id: companyId, claim_id: claimId, path, name: file.name.slice(-200) });
      if (saved.error) await db.storage.from("evidencias").remove([path]);
      setMessage(saved.error ? "No se pudo guardar el archivo." : "");
      router.refresh();
    }
    setBusy(false);
  }

  async function remove(file: File_) {
    setBusy(true);
    const db = createClient();
    const { data, error } = await db.storage.from("evidencias").remove([file.path]);
    if (error || !data.length) setMessage("No tienes permiso o no se pudo eliminar.");
    else {
      await db.from("claim_evidence").delete().eq("id", file.id);
      router.refresh();
    }
    setBusy(false);
  }

  return (
    <div className="space-y-2">
      {files.map((f) => (
        <div key={f.id} className="flex gap-3">
          <a href={f.url} target="_blank" rel="noreferrer" className="text-brand underline">{f.name}</a>
          <button type="button" disabled={busy} onClick={() => remove(f)} className="text-red-600">Eliminar</button>
        </div>
      ))}
      <label className="block">
        Agregar foto o documento
        <input
          type="file"
          disabled={busy}
          accept="image/jpeg,image/png,image/webp,application/pdf"
          onChange={(e) => {
            const file = e.target.files?.[0];
            e.target.value = "";
            if (file) upload(file);
          }}
          className="block"
        />
      </label>
      {message && <p role="status">{message}</p>}
    </div>
  );
}
