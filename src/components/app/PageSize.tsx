"use client";
import { usePathname, useRouter } from "next/navigation";
import { sizes } from "./sizes";

export function PageSize({ value, onChange }: { value: number; onChange?: (size: number) => void }) {
  const router = useRouter();
  const path = usePathname();

  function change(size: number) {
    if (onChange) return onChange(size);
    const next = new URLSearchParams(window.location.search);
    next.set("n", String(size));
    router.replace(`${path}?${next}`, { scroll: false });
  }

  return (
    <label className="flex items-center gap-2 text-sm text-slate-600">
      Mostrar
      <select key={value} defaultValue={value} onChange={(e) => change(Number(e.target.value))} className="rounded-md border border-slate-300 bg-white px-3 py-1.5">
        {sizes.map((s) => <option key={s} value={s}>{s}</option>)}
      </select>
    </label>
  );
}