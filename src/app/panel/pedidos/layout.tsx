import Link from "next/link";
import type { ReactNode } from "react";

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <>
      <div className="mb-4 flex justify-end gap-3 text-sm font-bold">
        <Link href="/panel/pedidos" className="rounded-lg border border-slate-300 px-4 py-2">Ver pedidos</Link>
        <Link href="/panel/seguimiento" className="rounded-lg border border-slate-300 px-4 py-2">Mensajes a clientes</Link>
        <Link href="/panel/pedidos/importar" className="rounded-lg bg-brand px-4 py-2 text-white">Importar desde Dropi</Link>
      </div>
      {children}
    </>
  );
}