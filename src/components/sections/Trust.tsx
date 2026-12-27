const items = ["Inteligencia operativa", "Control financiero", "Gestión centralizada", "Integración comercial", "Información estratégica"];

export default function Trust() {
  return (
    <div className="border-b border-navy/10 bg-soft">
      <ul className="mx-auto flex max-w-7xl flex-wrap justify-center gap-x-10 gap-y-3 px-5 py-6 text-sm font-bold text-muted lg:justify-between">
        {items.map((i) => <li key={i} className="flex items-center gap-2"><span className="size-1.5 rounded-full bg-teal" />{i}</li>)}
      </ul>
    </div>
  );
}
