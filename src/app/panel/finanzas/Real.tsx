import { Megaphone, Receipt, TrendingUp, Upload } from "lucide-react";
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

  const income = total("gain") + total("indemnity");
  const costs = total("freight") + total("other") + debt - fee;
  const summary = [
    { title: "Ingresos", value: income, note: "Ganancias e indemnizaciones", Icon: TrendingUp, tone: "bg-emerald-50 text-emerald-600" },
    { title: "Costos y descuentos", value: costs, note: "Fletes, comisiones y saldos", Icon: Receipt, tone: "bg-amber-50 text-amber-600" },
    { title: "Publicidad", value: -advertising, note: "Inversi\u00f3n registrada", Icon: Megaphone, tone: "bg-blue-50 text-blue-600" },
  ];
  const panel = "overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm";
  const summaryRow = "flex cursor-pointer items-center gap-2 px-5 py-4 text-sm font-bold";

  return (
    <section className="space-y-4">
      {msg && <p role="status" className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm font-bold text-amber-700">{msg}</p>}

      <div className="flex flex-wrap items-end justify-between gap-6 rounded-2xl bg-[#0B1B33] p-6 text-white shadow-lg md:p-8">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-teal">Ganancia real seg&uacute;n la cartera</p>
          <p className={`mt-2 text-4xl font-extrabold tabular-nums md:text-5xl ${profit < 0 ? "text-red-400" : "text-white"}`}>{money.format(profit)}</p>
          <p className="mt-2 text-sm text-white/60">Incluye todo lo cargado, sin filtro de fechas.</p>
        </div>
        <div className="rounded-xl border border-white/15 px-5 py-3">
          <p className="text-xs text-white/60">Retirado a tu banco</p>
          <p className="text-2xl font-bold tabular-nums">{money.format(withdrawn - fee)}</p>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {summary.map(({ title, value, note, Icon, tone }) => (
          <div key={title} className={`${panel} p-5`}>
            <div className="flex items-center gap-3">
              <span className={`grid size-10 place-items-center rounded-xl ${tone}`}><Icon size={20} aria-hidden /></span>
              <p className="text-sm font-bold text-slate-600">{title}</p>
            </div>
            <p className="mt-3 text-2xl font-extrabold tabular-nums">{money.format(value)}</p>
            <p className="text-xs text-slate-500">{note}</p>
          </div>
        ))}
      </div>

      <div className={panel}>
        <div className="border-b border-slate-200 px-5 py-4">
          <h2 className="font-bold">Estado de resultados</h2>
        </div>
        <dl className="text-sm">
          {rows.map(([name, value]) => (
            <div key={name} className="flex justify-between gap-4 border-b border-slate-100 px-5 py-3">
              <dt className="text-slate-600">{name}</dt>
              <dd className={`font-semibold tabular-nums ${value > 0 ? "text-emerald-600" : value < 0 ? "text-red-600" : "text-slate-400"}`}>{money.format(value)}</dd>
            </div>
          ))}
          <div className="flex justify-between gap-4 bg-soft px-5 py-4 text-base font-extrabold">
            <dt>Ganancia real</dt>
            <dd className={`tabular-nums ${profit < 0 ? "text-red-600" : "text-emerald-600"}`}>{money.format(profit)}</dd>
          </div>
        </dl>
      </div>

      <div className="grid items-start gap-4 md:grid-cols-2">
        <details className={panel}>
          <summary className={summaryRow}><Upload size={18} className="text-brand" aria-hidden /> Cargar cartera</summary>
          <form action={saveWallet} className="space-y-3 border-t border-slate-200 p-5">
            <label className="block text-sm">Cuenta
              <input name="account" list="cuentas" required maxLength={60} defaultValue={accounts[0] ?? "Principal"} placeholder="Nombre de tu cuenta" className={`block w-full ${control}`} /><datalist id="cuentas">{accounts.map((a) => <option key={a} value={a} />)}</datalist>
            </label>
            <label className="block text-sm">Pega las filas del historial de cartera
              <textarea name="text" required rows={5} className={`block w-full ${control}`} />
            </label>
            <button className={button}>Guardar cartera</button>
          </form>
        </details>
        <details className={panel}>
          <summary className={summaryRow}><Megaphone size={18} className="text-brand" aria-hidden /> Registrar publicidad ({ads.length})</summary>
          <div className="space-y-3 border-t border-slate-200 p-5">
            <form action={saveAd} className="flex flex-wrap items-end gap-3 text-sm">
              <label>Fecha<input type="date" name="date" required className={`block ${control}`} /></label>
              <label>Valor<input name="amount" inputMode="numeric" required className={`block ${control}`} /></label>
              <button className={button}>Guardar gasto</button>
            </form>
            {ads.map((a) => (
              <form key={a.id} action={deleteAd} className="flex items-center justify-between border-t border-slate-100 pt-2 text-sm">
                <input type="hidden" name="id" value={a.id} />
                <span>{a.spent_on.split("-").reverse().join("/")}</span>
                <span className="font-semibold tabular-nums">{money.format(Number(a.amount))}</span>
                <button className="text-red-600 underline">Borrar</button>
              </form>
            ))}
          </div>
        </details>
      </div>

      <h2 className="pt-4 text-lg font-bold">Detalle por pedidos</h2>
    </section>
  );
}
