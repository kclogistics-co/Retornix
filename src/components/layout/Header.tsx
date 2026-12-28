"use client";
import Image from "next/image";
import { useState } from "react";
import { Menu, X } from "lucide-react";
import { nav } from "@/config/site";

export default function Header() {
  const [open, setOpen] = useState(false);
  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-navy/90 text-white backdrop-blur">
      <div className="mx-auto flex h-18 max-w-7xl items-center justify-between px-5">
        <a href="#inicio"><Image src="/brand/logo-blanco.png" alt="RETORNIX" width={180} height={34} priority /></a>
        <nav className="hidden gap-8 text-sm font-semibold lg:flex">
          {nav.map((n) => <a key={n.href} href={n.href} className="text-white/75 transition hover:text-teal">{n.label}</a>)}
        </nav>
        <a href="/ingresar" className="ml-auto mr-3 text-sm font-bold hover:text-teal lg:ml-0 lg:mr-0">Ingresar</a>
        <a href="/#contacto" className="mr-4 rounded-lg bg-brand px-4 py-2 text-sm font-bold lg:mr-0">Solicitar demo</a>
        <button className="lg:hidden" onClick={() => setOpen(!open)} aria-expanded={open} aria-label="Menú">
          {open ? <X /> : <Menu />}
        </button>
      </div>
      {open && (
        <nav className="border-t border-white/10 px-5 py-3 lg:hidden">
          {nav.map((n) => <a key={n.href} href={n.href} onClick={() => setOpen(false)} className="block py-3 font-semibold">{n.label}</a>)}
        </nav>
      )}
    </header>
  );
}
