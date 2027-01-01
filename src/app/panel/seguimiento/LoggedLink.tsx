"use client";
import type { ReactNode } from "react";
import { record } from "./log";

export function LoggedLink({ href, oid, step, msg, className, children }: { href: string; oid: string; step: string; msg: string; className: string; children: ReactNode }) {
  return <a href={href} target="_blank" rel="noreferrer" onClick={() => record(oid, step, msg)} className={className}>{children}</a>;
}