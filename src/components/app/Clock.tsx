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
  return (
    <div className="flex items-center gap-2 text-xs font-bold text-slate-700 sm:text-sm">
      {country && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={`https://flagcdn.com/w40/${country.toLowerCase()}.png`} alt={country} width={24} />
      )}
      <span>{now.toLocaleDateString("es-CO", { day: "numeric", month: "short", year: "numeric" })}</span>
      <span>{now.toLocaleTimeString("es-CO", { hour: "numeric", minute: "2-digit" })}</span>
    </div>
  );
}