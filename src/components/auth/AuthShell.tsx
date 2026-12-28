import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";

export function AuthShell({ title, text, children }: { title: string; text: string; children: ReactNode }) {
  return (
    <main className="min-h-screen bg-navy bg-[radial-gradient(rgba(22,199,194,0.22)_5px,transparent_6px)] bg-[length:26px_26px] px-5 py-8">
      <Link href="/" className="mx-auto block w-fit">
        <Image src="/brand/logo-blanco.png" alt="RETORNIX" width={200} height={38} priority />
      </Link>
      <div className="mx-auto mt-8 w-full max-w-lg rounded-md bg-white px-6 py-9 shadow-xl sm:px-9">
        <h1 className="text-center text-xl font-extrabold text-brand">{title}</h1>
        <p className="mt-2 text-center text-muted">{text}</p>
        {children}
      </div>
      <p className="mt-10 text-center text-sm text-white/80">© 2026 RETORNIX</p>
    </main>
  );
}
