"use client";

import { useState, type InputHTMLAttributes } from "react";
import { Eye, EyeOff } from "lucide-react";

type Props = InputHTMLAttributes<HTMLInputElement> & { label: string; hideLabel?: boolean };

export function Field({ label, hideLabel, type = "text", ...rest }: Props) {
  const [error, setError] = useState("");
  const [show, setShow] = useState(false);
  const secret = type === "password";

  return (
    <label className="block">
      <span className={hideLabel ? "sr-only" : "mb-2 block font-semibold"}>{label}</span>
      <span className={`flex rounded-md border focus-within:ring-2 focus-within:ring-teal ${error ? "border-red-500" : "border-slate-300"}`}>
        <input
          {...rest}
          type={secret && show ? "text" : type}
          placeholder={label}
          className="min-w-0 flex-1 rounded-md px-3 py-2.5 outline-none"
          onInput={() => setError("")}
          onInvalid={(e) => {
            e.preventDefault();
            const v = e.currentTarget.validity;
            setError(v.valueMissing ? `Falta completar: ${label}` : v.tooShort ? "Usa mínimo 8 caracteres" : `Revisa el campo ${label}`);
          }}
        />
        {secret && (
          <button type="button" onClick={() => setShow(!show)} aria-label={show ? "Ocultar contraseña" : "Ver contraseña"} className="border-l border-slate-300 bg-soft px-3">
            {show ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        )}
      </span>
      {error && <span role="alert" className="mt-2 block px-3 text-sm text-red-600">{error}</span>}
    </label>
  );
}
