import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { remove, save } from "./actions";
import { forms, notes, reports } from "./config";
import { Delete } from "./Delete";
import { Activations } from "./Activations";

type Row = Record<string, string | number | null>;
const control = "rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm";
const box = "overflow-x-auto rounded-xl border border-slate-200 bg-white text-sm";

const csv = (rows: Row[]) =>
  [Object.keys(rows[0]), ...rows.map((r) => Object.values(r))]
    .map((line) => line.map((v) => {
      const text = String(v ?? "");
      return `"${(/^[=+\-@]/.test(text) ? `'${text}` : text).replaceAll('"', '""')}"`;
    }).join(";"))
    .join("\n");

async function Report({ section, q, page }: { section: string; q: string; page: number }) {
  const db = await createClient();
  const { data, error } = await db.rpc("admin_list", { section });
  if (error) return <p role="alert">No se pudo cargar. Revisa el SQL 008.</p>;
  const rows = (data as Row[]).filter((r) => Object.values(r).join(" ").toLowerCase().includes(q.toLowerCase()));
  const pages = Math.max(1, Math.ceil(rows.length / 20));
  const current = Math.min(Math.max(page, 1), pages);
  const link = (n: number) => `?q=${encodeURIComponent(q)}&page=${n}`;

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap justify-between gap-2">
        <form className="flex gap-2">
          <input name="q" defaultValue={q} placeholder="Buscar" aria-label="Buscar" className={control} />
          <button className={control}>Buscar</button>
        </form>
        {rows.length > 0 && <a href={`data:text/csv;charset=utf-8,%EF%BB%BF${encodeURIComponent(csv(rows))}`} download={`${section}.csv`} className={`${control} font-bold text-brand`}>Exportar CSV para Excel</a>}
      </div>
      {!rows.length ? <p className="text-sm text-slate-500">No hay registros.</p> : (
        <div className={box}>
          <table className="w-full text-left">
            <thead className="bg-soft"><tr>{Object.keys(rows[0]).map((k) => <th key={k} className="p-3">{k}</th>)}</tr></thead>
            <tbody>
              {rows.slice((current - 1) * 20, current * 20).map((r, i) => (
                <tr key={i} className="border-t border-slate-100">{Object.entries(r).map(([k, v]) => <td key={k} className="p-3">{typeof v === "number" ? v.toLocaleString("es-CO") : v}</td>)}</tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {pages > 1 && (
        <p className="flex gap-4 text-sm">
          {current > 1 && <Link href={link(current - 1)} className="text-brand">Anterior</Link>}
          Página {current} de {pages}
          {current < pages && <Link href={link(current + 1)} className="text-brand">Siguiente</Link>}
        </p>
      )}
    </div>
  );
}

async function Records({ section }: { section: string }) {
  const { table, fields } = forms[section];
  const db = await createClient();
  const { data, error } = await db.from(table).select("*").order("created_at", { ascending: false }).limit(100);
  if (error) return <p role="alert">No se pudo cargar. Revisa el SQL 008.</p>;

  return (
    <div className="space-y-4">
      <form action={save.bind(null, section)} className="flex flex-wrap items-end gap-3 rounded-xl border border-slate-200 bg-white p-4 text-sm">
        {fields.map(([name, label, type]) => (
          <label key={name} className="flex-1">
            {label}
            <input name={name} type={type} min={0} required={name !== "contact"} maxLength={name === "body" ? 500 : 60} className={`block w-full ${control}`} />
          </label>
        ))}
        <button className="rounded-lg bg-brand px-4 py-2 font-bold text-white">Guardar</button>
      </form>
      {!data.length ? <p className="text-sm text-slate-500">No hay registros.</p> : (
        <div className={box}>
          {data.map((r) => (
            <div key={r.id} className="flex justify-between gap-4 border-b border-slate-100 p-3">
              <span>{fields.map(([name]) => r[name]).filter((v) => v !== "").join(" · ")}</span>
              <Delete action={remove.bind(null, section, r.id)} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function Module({ section, q, page }: { section: string; q: string; page: number }) {
  if (section === "facturacion") return <Activations aviso={q} />;
  if (reports.includes(section)) return <Report section={section} q={q} page={page} />;
  if (Object.hasOwn(forms, section)) return <Records section={section} />;
  const [text, href, label] = notes[section];
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-6 text-sm">
      <p>{text}</p>
      {href && <Link href={href} className="mt-3 inline-block font-bold text-brand">{label}</Link>}
    </div>
  );
}
