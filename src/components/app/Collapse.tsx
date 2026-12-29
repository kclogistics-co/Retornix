"use client";
import { useState, type ReactNode } from "react";
import { Menu, X } from "lucide-react";

export function Collapse({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} className="mx-3 my-3 flex items-center gap-2 rounded-lg border border-white/30 px-3 py-2 text-sm font-bold text-white md:hidden">
        {open ? <X size={18} aria-hidden /> : <Menu size={18} aria-hidden />}
        {"Men\u00fa"}
      </button>
      <div
        onClick={(e) => { if ((e.target as HTMLElement).closest("a")) setOpen(false); }}
        className={`${open ? "block max-h-[65dvh] overflow-y-auto" : "hidden"} md:block md:max-h-none md:overflow-visible`}
      >
        {children}
      </div>
    </>
  );
}