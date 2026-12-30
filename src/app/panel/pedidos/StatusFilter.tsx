"use client";
import type { ReactNode } from "react";

export function StatusFilter({ value, className, children }: { value: string; className: string; children: ReactNode }) {
  return (
    <select key={value} name="estado" defaultValue={value} aria-label="Estado" className={className} onChange={(e) => e.target.form?.requestSubmit()}>
      {children}
    </select>
  );
}