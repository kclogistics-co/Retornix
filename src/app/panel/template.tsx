import Link from "next/link";
import { ThemeToggle } from "./ThemeToggle";

export default function Template({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Link href="/panel/confirmacion" className="fixed right-[19rem] top-2 z-50 rounded-lg bg-emerald-800 px-3 py-1.5 text-sm font-bold text-white max-sm:bottom-3 max-sm:right-3 max-sm:top-auto">Confirmar pedido</Link>
      <ThemeToggle />
      {children}
    </>
  );
}
