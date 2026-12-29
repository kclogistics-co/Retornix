"use client";
import { useState } from "react";
import { removeProduct, saveOrder, saveProduct, setStatus } from "./actions";

export type Product = { id: string; name: string; cost: number; prices: Record<string, number> };
export type Order = { id: string; order_date: string; customer: string; phone: string; address: string; city: string; detail: string; note: string; price: number; status: string };

const states = ["Pendiente", "Confirmado", "Despachado", "Entregado", "No entregado", "Devuelto", "Cancelado"];
export type Initial = Omit<Order, "id"> & { order_id: string };
const money = (n: number) => "$" + Number(n).toLocaleString("es-CO");
const card = "rounded-xl border border-slate-200 bg-white p-5 text-sm";
const field = "mt-1 block w-full rounded-md border border-slate-300 px-3 py-2 font-normal";
const main = "rounded-md bg-emerald-800 px-4 py-2 font-bold text-white disabled:opacity-50";
const alt = "rounded-md border border-slate-300 px-4 py-2 font-bold";
const label = (n: string) => (n === "1" ? "1 producto" : `Combo por ${n}`);
const today = () => new Date().toLocaleDateString("en-CA", { timeZone: "America/Bogota" });
const tel = (p: string) => p.replace(/\D/g, "").slice(-10);

const message = (o: Order) => `Hola ${o.customer} 💚 Te confirmo tu pedido:

📦 Pedido: ${o.detail}
💰 Total a pagar contraentrega: ${money(o.price)} (envío gratis)

👤 Nombre: ${o.customer}
📞 Teléfono: ${o.phone}
📍 Dirección: ${o.address}, ${o.city}

¿Está todo correcto? Respóndeme *SÍ* para despachar tu pedido 🚚`;

function ProductForm({ product, onDone }: { product?: Product; onDone: (m: string) => void }) {
  const [name, setName] = useState(product?.name ?? "");
  const [cost, setCost] = useState(String(product?.cost ?? ""));
  const [prices, setPrices] = useState<Record<string, string>>(Object.fromEntries(Object.entries(product?.prices ?? { "1": "" }).map(([k, v]) => [k, String(v)])));
  const [combo, setCombo] = useState("");

  return (
    <div className="mt-3 grid gap-3 rounded-lg border border-slate-200 p-4 font-bold sm:grid-cols-2">
      <label>Producto<input value={name} onChange={(e) => setName(e.target.value)} className={field} /></label>
      <label>Costo proveedor (unidad)<input type="number" min={0} value={cost} onChange={(e) => setCost(e.target.value)} className={field} /></label>
      <div className="flex flex-wrap items-end gap-3 sm:col-span-2">
        {Object.keys(prices).sort((a, b) => +a - +b).map((n) => (
          <label key={n}>Precio {label(n).toLowerCase()}
            <input type="number" min={0} value={prices[n]} onChange={(e) => setPrices({ ...prices, [n]: e.target.value })} className={`${field} w-36`} />
            {n !== "1" && <button type="button" onClick={() => setPrices(Object.fromEntries(Object.entries(prices).filter(([k]) => k !== n)))} className="mt-1 text-xs text-rose-600">Quitar</button>}
          </label>
        ))}
        <label>Combo por<input type="number" min={2} max={99} value={combo} onChange={(e) => setCombo(e.target.value)} className={`${field} w-20`} /></label>
        <button type="button" onClick={() => { if (+combo > 1) { setPrices({ ...prices, [combo]: "" }); setCombo(""); } }} className={alt}>+ Agregar combo</button>
      </div>
      <div className="flex gap-2 sm:col-span-2">
        <button type="button" className={main} onClick={async () => onDone(await saveProduct({ id: product?.id, name, cost: Number(cost), prices: Object.fromEntries(Object.entries(prices).filter(([, v]) => v !== "").map(([k, v]) => [k, Number(v)])) }))}>{product ? "Guardar producto" : "+ Agregar producto"}</button>
        {product && <button type="button" className={`${alt} text-rose-600`} onClick={async () => confirm(`¿Eliminar ${product.name}?`) && onDone(await removeProduct(product.id))}>Eliminar producto</button>}
      </div>
    </div>
  );
}

export function Confirm({ products, orders, returnPhones, initial }: { products: Product[]; orders: Order[]; returnPhones: string[]; initial?: Initial }) {
  const [editId, setEditId] = useState("");
  const [productId, setProductId] = useState(products[0]?.id ?? "");
  const product = products.find((p) => p.id === productId) ?? products[0];
  const combos = Object.keys(product?.prices ?? {}).sort((a, b) => +a - +b);
  const [combo, setCombo] = useState("");
  const n = combos.includes(combo) ? combo : combos[0] ?? "1";
  const suggested = product ? `${label(n)} de ${product.name} — tallas: ` : "";
  const [detail, setDetail] = useState<string | null>(initial?.detail ?? null);
  const [custom, setCustom] = useState<number | null>(initial ? initial.price : null);
  const [orderId, setOrderId] = useState(initial?.order_id);
  const [data, setData] = useState({ order_date: initial?.order_date ?? today(), customer: initial?.customer ?? "", phone: initial?.phone ?? "", address: initial?.address ?? "", city: initial?.city ?? "", note: initial?.note ?? "", status: initial?.status ?? "Pendiente" });
  const complete = !!(initial?.phone && initial.address && initial.city);
  const [text, setText] = useState(complete ? message({ ...initial!, id: "" }) : "");
  const [target, setTarget] = useState(complete ? tel(initial!.phone) : "");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const price = custom ?? product?.prices[n] ?? 0;
  const previous = data.phone.length >= 7 ? returnPhones.filter((p) => tel(p) === tel(data.phone)).length : 0;
  const show = (o: Order) => { setText(message(o)); setTarget(tel(o.phone)); };
  const bind = (k: keyof typeof data) => ({ value: data[k], onChange: (e: { target: { value: string } }) => setData({ ...data, [k]: e.target.value }), className: field });

  async function save() {
    setBusy(true);
    const order = { ...data, detail: detail ?? suggested, price };
    const problem = product || orderId ? await saveOrder({ ...order, order_id: orderId }) : "Primero agrega un producto.";
    setBusy(false);
    setNotice(problem || "Pedido guardado.");
    if (problem) return;
    show({ ...order, id: "" });
    setData({ ...data, customer: "", phone: "", address: "", city: "", note: "" });
    setDetail(null);
    setCustom(null);
    setOrderId(undefined);
  }

  return (
    <>
      {notice && <p role="status" className="rounded-lg border border-slate-300 p-3 text-sm font-bold">{notice}</p>}
      <section className={card}>
        <h2 className="text-base font-bold">1. Mis productos y combos</h2>
        <select value={editId} onChange={(e) => setEditId(e.target.value)} aria-label="Producto registrado" className={field}>
          <option value="">+ Nuevo producto</option>
          {products.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
        </select>
        <ProductForm key={editId + products.length} product={products.find((p) => p.id === editId)} onDone={(m) => setNotice(m || "Productos actualizados.")} />
      </section>

      <section className={card}>
        <h2 className="text-base font-bold">2. Registrar un pedido</h2>
        <div className="mt-3 grid gap-3 font-bold sm:grid-cols-2 lg:grid-cols-5">
          <label>Fecha<input type="date" {...bind("order_date")} /></label>
          <label>Nombre del cliente<input {...bind("customer")} /></label>
          <label>Teléfono<input type="tel" placeholder="3001234567" {...bind("phone")} /></label>
          <label>Dirección<input placeholder="Calle, número, barrio" {...bind("address")} /></label>
          <label>Ciudad<input {...bind("city")} /></label>
        </div>
        {previous > 0 && <p role="alert" className="mt-3 rounded-lg bg-rose-100 p-3 font-bold text-rose-800">Cuidado: este celular ya tiene {previous} devolución(es). Confirma antes de despachar.</p>}
        <div className="mt-3 grid gap-3 font-bold sm:grid-cols-3">
          <label>Producto<select value={product?.id ?? ""} onChange={(e) => { setProductId(e.target.value); setDetail(null); setCustom(null); }} className={field}>{products.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select></label>
          <label>Combo<select value={n} onChange={(e) => { setCombo(e.target.value); setDetail(null); setCustom(null); }} className={field}>{combos.map((c) => <option key={c} value={c}>{label(c)} — {money(product!.prices[c])}</option>)}</select></label>
          <label>Estado<select {...bind("status")}>{states.map((s) => <option key={s}>{s}</option>)}</select></label>
          <label className="sm:col-span-3">Detalle del pedido (tallas, colores, cantidades)<textarea rows={3} value={detail ?? suggested} onChange={(e) => setDetail(e.target.value)} className={field} /></label>
          <label className="sm:col-span-3">Nota (el pedido se marca en amarillo)<input placeholder="Ej: llamar antes de entregar, cambio de talla" {...bind("note")} /></label>
        </div>
        <label className="mt-3 block font-bold">Precio de este pedido<input type="number" min={0} value={price} onChange={(e) => setCustom(Number(e.target.value))} className={`${field} max-w-48`} /></label>
        <button onClick={save} disabled={busy} className={`${main} mt-2`}>{busy ? "Guardando…" : "Guardar pedido"}</button>
        {text && (
          <div className="mt-4">
            <p className="font-bold">Mensaje de confirmación. Revisa los datos y envíaselo al cliente:</p>
            <textarea rows={12} value={text} onChange={(e) => setText(e.target.value)} aria-label="Mensaje de confirmación" className={field} />
            <div className="mt-2 flex gap-2">
              <button onClick={() => navigator.clipboard.writeText(text).then(() => setNotice("Mensaje copiado."))} className={main}>Copiar mensaje</button>
              <a href={`https://wa.me/57${target}?text=${encodeURIComponent(text)}`} target="_blank" rel="noreferrer" className={alt}>Abrir en WhatsApp</a>
            </div>
          </div>
        )}
      </section>

      <section className={card}>
        <h2 className="text-base font-bold">3. Pedidos registrados</h2>
        {orders.map((o) => (
          <div key={o.id} className={`mt-2 flex flex-wrap items-center gap-3 rounded-lg border p-3 ${o.note ? "border-amber-400 bg-amber-100 text-slate-900" : "border-slate-200"}`}>
            <div className="min-w-56 flex-1"><b>{o.customer}</b> · {o.phone} · {o.city}<p>{o.detail} · {money(o.price)}</p>{o.note && <p className="font-bold">Nota: {o.note}</p>}</div>
            <select value={o.status} onChange={async (e) => setNotice(await setStatus(o.id, e.target.value))} aria-label={`Estado de ${o.customer}`} className="rounded-md border border-slate-300 bg-white px-3 py-2 text-slate-900">{states.map((s) => <option key={s}>{s}</option>)}</select>
            <button onClick={() => show(o)} className={alt}>Ver mensaje</button>
          </div>
        ))}
        {!orders.length && <p className="mt-2 text-slate-500">Aún no hay pedidos.</p>}
      </section>
    </>
  );
}
