import type { Metadata } from "next";
import { Suspense, type ReactNode } from "react";
import { Logo } from "../../components/app/Logo";
import { signOut } from "../ingresar/actions";
import { SupportButton } from "../../components/app/SupportButton";
import { AdminLink } from "../../components/app/AdminLink";
import { Notice } from "../../components/app/Notice";
import { Nav } from "../../components/app/Nav";
import { Collapse } from "../../components/app/Collapse";
import { PlanGate } from "../../components/app/PlanGate";

import { UserMenu } from "../../components/app/UserMenu";
import { LocalTime } from "../../components/app/LocalTime";
import { ThemeToggle } from "./ThemeToggle";
export const metadata: Metadata = { title: "Panel | RETORNIX", robots: { index: false, follow: false } };

export default function PanelLayout({ children }: { children: ReactNode }) {
  return (
    <div className="fixed inset-0 z-[100] flex flex-col overflow-hidden bg-slate-50 text-slate-900 md:flex-row">
      <aside className="shrink-0 bg-[#0B1B33] md:w-64 md:overflow-y-auto">
        <div className="hidden px-5 md:block md:pb-2 md:pt-5">
          <Logo />
        </div>
        <Collapse>
        <AdminLink />
        <Suspense>
          <Nav />
        </Suspense>
        </Collapse>
      </aside>
      <div className="flex min-h-0 min-w-0 flex-1 flex-col">
        <header className="flex items-center justify-between gap-4 border-b border-slate-200 bg-white py-3 pl-14 pr-3 md:px-5">
          <p className="hidden text-sm text-slate-600 md:block">Detecta pérdidas. Recupera rentabilidad.</p>
          <div className="ml-auto flex items-center gap-4"><Suspense><LocalTime /></Suspense><Suspense><UserMenu /></Suspense></div>
        </header>
        <Notice />
        <main className="flex-1 overflow-y-auto [scrollbar-width:thin] [scrollbar-color:#cbd5e1_transparent] p-5 md:p-8"><Suspense><PlanGate>{children}</PlanGate></Suspense></main>
        <ThemeToggle />
        <SupportButton ai={!!process.env.ANTHROPIC_API_KEY} />
      </div>
    </div>
  );
}
