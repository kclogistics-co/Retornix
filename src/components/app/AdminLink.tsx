"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ShieldCheck } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

// Solo muestra el acceso. La proteccion real esta en /admin y en la base de datos.
export function AdminLink() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    createClient().auth.getUser().then(({ data }) => setShow(data.user?.app_metadata.role === "superadmin"));
  }, []);

  if (!show) return null;
  return (
    <Link href="/admin" className="m-3 flex items-center gap-3 rounded-lg bg-gradient-to-r from-brand to-teal px-3 py-2.5 text-sm font-bold text-white">
      <ShieldCheck size={18} aria-hidden />
      Superadministrador
    </Link>
  );
}
