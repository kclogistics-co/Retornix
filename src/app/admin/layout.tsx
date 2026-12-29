import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense, type ReactNode } from "react";
import { createClient } from "@/lib/supabase/server";
import { Frame } from "./Shell";

export const metadata: Metadata = { title: "Superadministrador | RETORNIX", robots: { index: false, follow: false } };

async function Guard({ children }: { children: ReactNode }) {
  const db = await createClient();
  const { data: { user } } = await db.auth.getUser();
  if (user?.app_metadata.role !== "superadmin") redirect("/panel");
  return <Frame email={user.email ?? ""}>{children}</Frame>;
}

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={<p className="p-8">Cargando...</p>}>
      <Guard>{children}</Guard>
    </Suspense>
  );
}
