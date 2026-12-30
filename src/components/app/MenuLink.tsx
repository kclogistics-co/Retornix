"use client";
import Link from "next/link";
import type { ReactNode } from "react";

export function MenuLink({ href, className, children }: { href: string; className: string; children: ReactNode }) {
  return (
    <Link href={href} className={className} onClick={(e) => e.currentTarget.closest("details")?.removeAttribute("open")}>
      {children}
    </Link>
  );
}