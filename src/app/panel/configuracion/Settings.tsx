"use client";
import { useActionState, useState } from "react";
import { Moon, Sun } from "lucide-react";
import { changePassword, saveCompany } from "./actions";

type Company = { id: string; name: string; nit: string; phone: string; email: string; city: string; logo: string };
const card = "rounded-xl border border-slate-200 bg-white p-5 text-sm";
const field = "mt-1 block w-full rounded-md border border-slate-300 px-3 py-2 font-normal";
const button = "rounded-md bg-blue-700 px-4 py-2 font-bold text-white disabled:opacity-50";

export function Settings({ company, admin }: { company: Company; admin: boolean }) {
  const [logo, setLogo] = useState("");
  const [saved, save, saving] = useActionState(saveCompany, "");
  const [changed, change, changing] = useActionState(changePassword, "");
  const theme = (dark: boolean) => window.dispatchEvent(new CustomEvent("retornix-tema", { detail: dark }));

  async function pick(file?: File) {
    if (!file) return;
    const img = await createImageBitmap(file);
    const scale = Math.min(1, 240 / Math.max(img.width, img.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(img.width * scale);
    canvas.height = Math.round(img.height * scale);
    canvas.getContext("2d")!.drawImage(img, 0, 0, canvas.width, canvas.height);
    setLogo(canvas.toDataURL("image/png"));
  }

  return (
    <>
      <section className={card}>
        <h2 className="text-base font-bold">Apariencia</h2>
        <div className="mt-3 flex gap-3">
          <button type="button" onClick={() => theme(false)} className="flex items-center gap-2 rounded-lg border border-slate-300 px-4 py-2 font-bold"><Sun size={16} /> Modo claro</button>
          <button type="button" onClick={() => theme(true)} className="flex items-center gap-2 rounded-lg border border-slate-600 bg-[#0B1B33] px-4 py-2 font-bold text-white"><Moon size={16} /> Modo oscuro</button>
        </div>
      </section>

      <form action={save} className={card}>
        <fieldset disabled={!admin} className="grid gap-3 font-bold sm:grid-cols-2">
          <h2 className="text-base sm:col-span-2">Información de la empresa</h2>
          <input type="hidden" name="id" value={company.id} />
          <input type="hidden" name="logo" value={logo} />
          {([["name", "Nombre"], ["nit", "NIT"], ["phone", "Teléfono"], ["email", "Correo"], ["city", "Dirección y ciudad"]] as const).map(([k, t]) => (
            <label key={`${k}-${company[k]}`}>{t}<input name={k} required={k === "name"} defaultValue={company[k]} className={field} /></label>
          ))}
          <label>Logo de la empresa<input type="file" accept="image/png,image/jpeg,image/webp" onChange={(e) => pick(e.target.files?.[0])} className={field} /></label>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {(logo || company.logo) && <img src={logo || company.logo} alt="Logo de la empresa" className="h-16 rounded bg-[#ffffff] object-contain p-1" />}
          <div className="sm:col-span-2"><button disabled={saving} className={button}>Guardar</button> <span role="status">{saved}</span></div>
        </fieldset>
        {!admin && <p className="mt-2 text-slate-500">Solo el administrador puede editar estos datos.</p>}
      </form>

      <section className={card}>
        <h2 className="text-base font-bold">Preferencias</h2>
        <p className="mt-2">Moneda: <b>Peso colombiano (COP)</b></p>
        <p>Zona horaria: <b>América/Bogotá</b></p>
        <p className="mt-2">Las reglas de alertas están en <a href="/panel/automatizaciones" className="font-bold text-blue-600 underline">Automatizaciones</a>.</p>
      </section>

      <form action={change} className={`${card} grid gap-3 font-bold sm:grid-cols-2`}>
        <h2 className="text-base sm:col-span-2">Cambiar mi contraseña</h2>
        <label>Nueva contraseña<input name="password" type="password" minLength={10} required autoComplete="new-password" className={field} /></label>
        <label>Repetir contraseña<input name="repeat" type="password" minLength={10} required autoComplete="new-password" className={field} /></label>
        <div className="sm:col-span-2"><button disabled={changing} className={button}>Cambiar contraseña</button> <span role="status">{changed}</span></div>
      </form>
    </>
  );
}
