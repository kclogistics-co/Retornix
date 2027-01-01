"use client";

import Link from "next/link";
import { Search, Wallet } from "lucide-react";
import { usePathname } from "next/navigation";
import { modules } from "./modules";

export function Nav() {
  const path = usePathname();

  return (
    <nav aria-label="Módulos" className="flex flex-col gap-1 p-3">
      {[...modules.flatMap((m) => (m.slug === "dashboard" ? [m, { slug: "productos", name: "Productos", icon: Search }] : [m])), { slug: "finanzas", name: "Finanzas", icon: Wallet }].map(({ slug, name, icon: Icon }) => {
        const href = slug ? `/panel/${slug}` : "/panel";
        const active = path === href;
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className={`flex shrink-0 items-center gap-3 rounded-md px-3 py-2 text-sm focus-visible:outline-2 focus-visible:outline-[#2DD4BF] ${
              active ? "bg-[#2563EB] text-white" : "text-slate-300 hover:bg-white/10 hover:text-white"
            }`}
          >
            <Icon size={18} aria-hidden />
            {name}
          </Link>
        );
      })}
    </nav>
  );
}
