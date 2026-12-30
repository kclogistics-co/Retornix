import { createClient } from "@/lib/supabase/server";
import { deleteAd, saveAd, saveWallet } from "./actions";

type Move = { account: string; move_id: number; amount: number; previous: number; description: string };
const money = new Intl.NumberFormat("es-CO", { style: "currency", currency: "COP", maximumFractionDigits: 0 });
const card = "rounded-xl border border-slate-200 bg-white p-4";
const control = "rounded-md border border-slate-300 bg-white px-3 py-2 text-sm";
const button = "rounded-md bg-brand px-4 py-2 text-sm font-bold text-white";

function kind(d: string) {
  const t = d.toUpperCase();
  if (t.includes("GANANCIA EN LA ORDEN")) return "gain";
  if (t.includes("INDEMINZADA") || t.includes("INDEMNIZADA")) return "indemnity";
  if (t.includes("TRANSFERENCIA DE WALLET") || t.includes("SALDO NEGATIVO")) return "internal";
  if (t.includes("RETIRO")) return "withdrawal";
  if (t.includes("FLETE")) return "freight";
  if (t.includes("RECARGA DE WALLET")) return "topup";
  return "other";
}

export default async function Real({ searchParams }: { searchParams: Promise<{ msg?: string; desde?: string }> }) {
  const { msg } = await searchParams;
  const db = await createClient();
  const moves: Move[] = [];
  for (let from = 0; ; from += 1000) {
    const { data, error } = await db.from("wallet_moves").select("account, move_id, amount, previous, description").order("move_id").range(from, from + 999);
    if (error) return <p role="alert">No se pudo cargar la cartera. Revisa el SQL.</p>;
    moves.push(...(data as Move[]));
    if (data.length < 1000) break;
  }
  const { data: ads, error } = await db.from("ad_expenses").select("id, spent_on, amount").order("spent_on");
  if (error) return <p role="alert">No se pudo cargar la publicidad.</p>;

  const total = (k: string) => moves.filter((m) => kind(m.description) === k).reduce((t, m) => t + Number(m.amount), 0);
  const accounts = [...new Set(moves.map((m) => m.account))];
  const firsts = accounts.map((a) => moves.find((m) => m.account === a)!);
  const debt = firsts.reduce((t, m) => t + Math.min(0, Number(m.previous)), 0);
  const withdrawn = -total("withdrawal");
  const fee = Math.round(withdrawn * 0.004);
  const advertising = ads.reduce((t, a) => t + Number(a.amount), 0);
  const profit = total("gain") + total("indemnity") + total("freight") + total("other") + debt - fee - advertising;
  const rows = [
    ["Ganancias de pedidos", total("gain")],
    ["Indemnizaciones", total("indemnity")],
    ["Fletes cobrados", total("freight")],
    ["Otros movimientos", total("other")],
    ["Saldos negativos anteriores", debt],
    ["Comisiones de retiro (0,4 %)", -fee],
    ["Publicidad", -advertising],
  ] as const;

  return (
    <section className="space-y-3">
      <h2 className="text-lg font-bold">Ganancia real (seg{"\u00fan"} la cartera)</h2>
      {msg && <p role="status" className="text-sm font-bold text-amber-600">{msg}</p>}
      <div className={card}>
        <p className={`text-3xl font-bold ${profit < 0 ? "text-red-600" : "text-emerald-600"}`}>{money.format(profit)}</p>
        <dl className="mt-3 max-w-md text-sm">
          {rows.map(([name, value]) => (
            <div key={name} className="flex justify-between border-t border-slate-200 py-1">
              <dt>{name}</dt><dd>{money.format(value)}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-3 text-sm text-slate-500">Retirado a tu banco: {money.format(withdrawn - fee)}. Incluye todo lo cargado, sin filtro de fechas.</p>
      </div>
      <form action={saveWallet} className={`${card} space-y-2`}>
        <label className="block text-sm">Cuenta{" "}
          <select name="account" className={control}><option>Principal</option><option>Brisa Hogar</option></select>
        </label>
        <label className="block text-sm">Pega las filas del historial de cartera
          <textarea name="text" required rows={4} className={`block w-full ${control}`} />
        </label>
        <button className={button}>Guardar cartera</button>
      </form>
      <div className={`${card} space-y-2`}>
        <form action={saveAd} className="flex flex-wrap items-end gap-3 text-sm">
          <label>Fecha<input type="date" name="date" required className={`block ${control}`} /></label>
          <label>Publicidad<input name="amount" inputMode="numeric" required className={`block ${control}`} /></label>
          <button className={button}>Guardar gasto</button>
        </form>
        {ads.map((a) => (
          <form key={a.id} action={deleteAd} className="flex items-center gap-3 text-sm">
            <input type="hidden" name="id" value={a.id} />
            <span>{a.spent_on.split("-").reverse().join("/")}: {money.format(Number(a.amount))}</span>
            <button className="text-red-600 underline">Borrar</button>
          </form>
        ))}
      </div>
      <h2 className="pt-3 text-lg font-bold">Detalle por pedidos</h2>
    </section>
  );
}