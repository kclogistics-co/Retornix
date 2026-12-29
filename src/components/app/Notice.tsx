"use client";

import { useEffect, useState } from "react";
import { Bell } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

export function Notice() {
  const [notice, setNotice] = useState<{ title: string; body: string } | null>(null);

  useEffect(() => {
    createClient().from("admin_notices").select("title, body").order("created_at", { ascending: false }).limit(1).maybeSingle().then(({ data }) => setNotice(data));
  }, []);

  if (!notice) return null;
  return (
    <p role="status" className="flex items-center gap-2 bg-brand px-5 py-2 text-sm text-white">
      <Bell size={16} aria-hidden />
      <strong>{notice.title}:</strong> {notice.body}
    </p>
  );
}
