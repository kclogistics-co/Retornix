import type { ReactNode } from "react";
import { createClient } from "@/lib/supabase/server";
import { Gate } from "./Gate";

export async function PlanGate({ children }: { children: ReactNode }) {
  const db = await createClient();
  const { data } = await db.rpc("my_plan");
  return <Gate plan={data as string | null} whatsapp={(process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "").replace(/\D/g, "")}>{children}</Gate>;
}