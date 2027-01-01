"use client";
import { useState } from "react";

export function Chart({ values, labels }: { values: number[]; labels: string[] }) {
  const [days, setDays] = useState(7);
  const data = values.slice(-days);
  const top = Math.max(1, ...data);
  const points = data.map((v, i) => [6 + (i * 288) / (data.length - 1), 60 - (v / top) * 52]);

  return (
    <div className="border-t border-slate-100 pt-3">
      <div className="grid grid-cols-2 gap-2 text-sm font-bold">
        {[7, 30].map((d) => (
          <button key={d} type="button" onClick={() => setDays(d)} className={`rounded-full py-1.5 ${days === d ? "bg-slate-100" : "text-slate-400"}`}>{d} d&iacute;as</button>
        ))}
      </div>
      <svg viewBox="0 0 300 68" className="mt-3 w-full text-[#0CA699]" role="img" aria-label={`Ventas por dia: ${data.join(", ")}`}>
        <line x1="6" x2="294" y1="62" y2="62" stroke="#e2e8f0" />
        <polyline points={points.map((p) => p.join(",")).join(" ")} fill="none" stroke="currentColor" strokeWidth="2" />
        {points.map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r={days === 7 ? 3.5 : 2} fill="#ffffff" stroke="currentColor" strokeWidth="1.5">
            <title>{`${labels.slice(-days)[i]}: ${data[i]}`}</title>
          </circle>
        ))}
      </svg>
      <div className="flex justify-between text-xs text-slate-500"><span>{labels.slice(-days)[0]}</span><span>{labels[labels.length - 1]}</span></div>
    </div>
  );
}