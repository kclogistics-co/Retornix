"use client";
import Image from "next/image";
import { useState, type ReactNode } from "react";
import { Menu, X } from "lucide-react";

export function Collapse({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" onClick={() => setOpen(true)} aria-label={"Abrir men\u00fa"} aria-expanded={open} className="fixed left-3 top-3 z-[115] grid size-9 place-items-center rounded-lg bg-[#0B1B33] text-white md:hidden">
        <Menu size={20} aria-hidden />
      </button>
      {open && <div onClick={() => setOpen(false)} className="fixed inset-0 z-[120] bg-black/50 md:hidden" />}
      <div
        onClick={(e) => { if ((e.target as HTMLElement).closest("a")) setOpen(false); }}
        className={`${open ? "block" : "hidden"} fixed inset-y-0 left-0 z-[130] w-64 max-w-[75vw] overflow-y-auto bg-[#0B1B33] pb-6 shadow-2xl md:static md:z-auto md:block md:w-auto md:max-w-none md:overflow-visible md:pb-0 md:shadow-none`}
      >
        <div className="flex items-center justify-between px-4 pt-4 md:hidden">
          <Image src="/brand/logo-blanco.png" alt="RETORNIX" width={130} height={25} />
          <button type="button" onClick={() => setOpen(false)} aria-label={"Cerrar men\u00fa"} className="text-white">
            <X size={22} aria-hidden />
          </button>
        </div>
        {children}
      </div>
    </>
  );
}