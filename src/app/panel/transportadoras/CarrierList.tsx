"use client";
import Image from "next/image";
import { useEffect, useState } from "react";
import { ChevronDown, ChevronUp, GripVertical } from "lucide-react";

type Item = { name: string; file: string; returns: number; cost: number; sent: number; delivered: number };
const pesos = new Intl.NumberFormat("es-CO", { style: "currency", currency: "COP", maximumFractionDigits: 0 });
const KEY = "retornix-orden-transportadoras";

export function CarrierList({ items }: { items: Item[] }) {
  const [order, setOrder] = useState(items.map((c) => c.name));
  const [dragged, setDragged] = useState<string | null>(null);

  useEffect(() => {
    try {
      const saved: string[] = JSON.parse(localStorage.getItem(KEY) ?? "[]");
      if (saved.length) setOrder((o) => [...saved.filter((n) => o.includes(n)), ...o.filter((n) => !saved.includes(n))]);
    } catch {}
  }, []);

  function move(name: string, to: number) {
    if (to < 0 || to >= order.length) return;
    const next = order.filter((n) => n !== name);
    next.splice(to, 0, name);
    setOrder(next);
    try { localStorage.setItem(KEY, JSON.stringify(next)); } catch {}
  }

  return (
    <ul className="mt-4 space-y-2">
      {order.map((name, i) => {
        const c = items.find((x) => x.name === name);
        if (!c) return null;
        return (
          <li key={name} onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); if (dragged) move(dragged, i); setDragged(null); }}
            className={`flex flex-wrap items-center gap-3 rounded-lg border bg-white p-3 ${dragged === name ? "border-blue-600 opacity-50" : "border-slate-200"}`}>
            <span draggable onDragStart={(e) => { e.dataTransfer.setData("text/plain", name); e.dataTransfer.setDragImage(e.currentTarget.parentElement!, 20, 20); setDragged(name); }} onDragEnd={() => setDragged(null)}
              className="cursor-grab p-1 text-slate-400 active:cursor-grabbing" title="Arrastrar"><GripVertical /></span>
            <span className="w-6 text-center font-extrabold">{i + 1}</span>
            <Image src={`/carriers/${c.file}.png`} alt="" width={80} height={44} className="h-11 w-20 object-contain" />
            <div className="min-w-48 flex-1">
              <b>{c.name}</b>
              <p className="text-sm text-slate-600">{c.returns} devoluciones · {pesos.format(c.cost)} en fletes</p>
            </div>
            <p className="text-sm font-bold text-slate-700">{c.sent} pedidos, {c.delivered} entregados</p>
            <div className="flex flex-col text-slate-500">
              <button onClick={() => move(name, i - 1)} disabled={i === 0} aria-label={`Subir ${c.name}`} className="disabled:opacity-30"><ChevronUp size={20} /></button>
              <button onClick={() => move(name, i + 1)} disabled={i === order.length - 1} aria-label={`Bajar ${c.name}`} className="disabled:opacity-30"><ChevronDown size={20} /></button>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
