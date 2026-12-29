"use client";
import { useEffect, useState } from "react";

export function Clock({ country }: { country: string }) {
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    const tick = () => setNow(new Date());
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);

  if (!now) return null;
  const date = now.toLocaleDateString("es-CO", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
  return (
    <div className="flex items-center gap-3 rounded-xl border border-slate-200 px-3 py-1.5">
      {country && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={`https://flagcdn.com/w80/${country.toLowerCase()}.png`} alt={country} className="h-5 w-7 rounded-sm object-cover shadow" />
      )}
      <div className="border-l border-slate-200 pl-3 leading-tight text-slate-700">
        <p className="text-sm font-extrabold tabular-nums">{now.toLocaleTimeString("es-CO", { hour: "2-digit", minute: "2-digit" })}</p>
        <p className="hidden text-xs text-slate-500 md:block">{date.charAt(0).toUpperCase() + date.slice(1)}</p>
      </div>
    </div>
  );
}