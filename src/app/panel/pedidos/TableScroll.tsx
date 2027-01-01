"use client";
import { useRef, type PointerEvent, type ReactNode } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

const arrow = "grid size-9 place-items-center rounded-full bg-brand text-white shadow";
const fixed = "[&_thead_th]:sticky [&_thead_th]:top-0 [&_thead_th]:z-10 [&_thead_th]:bg-soft [&_tbody_td:first-child]:sticky [&_tbody_td:first-child]:left-0 [&_tbody_td:first-child]:bg-white [&_thead_th:first-child]:left-0 [&_thead_th:first-child]:z-20";

export function TableScroll({ children }: { children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; left: number } | null>(null);
  const move = (side: number) => box.current?.scrollBy({ left: side * box.current.clientWidth * 0.7, behavior: "smooth" });

  function down(e: PointerEvent) {
    if (e.pointerType !== "mouse" || (e.target as HTMLElement).closest("a,button,select,input")) return;
    drag.current = { x: e.clientX, left: box.current!.scrollLeft };
  }
  function drags(e: PointerEvent) {
    if (drag.current && e.buttons === 1) box.current!.scrollLeft = drag.current.left - (e.clientX - drag.current.x);
  }

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-end gap-2 text-xs text-slate-500">
        <span className="hidden md:inline">Arrastra la tabla o usa las flechas</span>
        <button type="button" onClick={() => move(-1)} aria-label="Ver columnas anteriores" className={arrow}><ChevronLeft size={20} /></button>
        <button type="button" onClick={() => move(1)} aria-label="Ver columnas siguientes" className={arrow}><ChevronRight size={20} /></button>
      </div>
      <div ref={box} onPointerDown={down} onPointerMove={drags} onPointerUp={() => (drag.current = null)} className={`max-h-[70vh] cursor-grab overflow-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden rounded-xl border border-slate-200 bg-white active:cursor-grabbing active:select-none ${fixed}`}>
        {children}
      </div>
    </div>
  );
}