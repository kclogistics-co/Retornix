"use client";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useRef } from "react";

export function SearchInput({ placeholder, className }: { placeholder: string; className: string }) {
  const router = useRouter();
  const path = usePathname();
  const params = useSearchParams();
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  function search(value: string) {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      const next = new URLSearchParams(window.location.search);
      if (value.trim()) next.set("q", value.trim());
      else next.delete("q");
      router.replace(`${path}?${next}`, { scroll: false });
    }, 300);
  }

  return <input name="q" type="search" autoComplete="off" defaultValue={params.get("q") ?? ""} onChange={(e) => search(e.target.value)} placeholder={placeholder} aria-label={placeholder} className={className} />;
}