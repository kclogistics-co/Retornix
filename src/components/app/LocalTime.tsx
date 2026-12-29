import { headers } from "next/headers";
import { Clock } from "./Clock";

export async function LocalTime() {
  const country = (await headers()).get("x-vercel-ip-country") ?? "";
  return <Clock country={country} />;
}