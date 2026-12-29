"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { Collapse } from "../../components/app/Collapse";
import { groups, sections } from "./sections";

export function Menu() {
  const path = usePathname();
  return (
    <nav aria-label="Administración" className="space-y-5 p-3">
      {groups.map((g) => (
        <div key={g.title} className="block">
          <p className="px-3 pb-1 text-xs font-bold text-teal">{g.title}</p>
          {g.items.map(([slug, name, Icon]) => {
            const href = slug ? `/admin/${slug}` : "/admin";
            return (
              <Link key={href} href={href} aria-current={path === href ? "page" : undefined} className={`flex items-center gap-3 whitespace-nowrap rounded-lg px-3 py-2 text-sm ${path === href ? "bg-brand font-bold text-white" : "text-white/75 hover:bg-white/10"}`}>
                <Icon size={18} aria-hidden />
                {name}
              </Link>
            );
          })}
        </div>
      ))}
    </nav>
  );
}

export function Crumbs() {
  const slug = usePathname().split("/")[2] ?? "";
  return <p className="text-sm text-slate-500">Superadministrador / <strong className="text-navy">{sections.find(([s]) => s === slug)?.[1]}</strong></p>;
}

export function Frame({ email, children }: { email: string; children: ReactNode }) {
  return (
    <div className="fixed inset-0 z-[100] flex flex-col overflow-hidden bg-soft text-navy md:flex-row">
      <aside className="shrink-0 bg-navy md:w-64 md:overflow-y-auto">
        <div className="hidden px-5 pt-5 md:block"><Image src="/brand/logo-blanco.png" alt="RETORNIX" width={160} height={30} priority /></div>
        <Collapse><Menu /></Collapse>
      </aside>
      <div className="flex min-h-0 min-w-0 flex-1 flex-col">
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-white py-3 pl-14 pr-3 md:px-5">
          <Crumbs />
          <div className="flex items-center gap-3 text-sm">
            <span>{email}</span>
            <Link href="/panel" className="font-bold text-brand">Ir al panel de cliente</Link>
          </div>
        </header>
        <main className="flex-1 overflow-y-auto p-5 md:p-8">{children}</main>
      </div>
    </div>
  );
}
