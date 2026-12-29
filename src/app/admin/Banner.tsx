import { sections } from "./sections";

export function Banner({ slug }: { slug: string }) {
  const item = sections.find(([s]) => s === slug);
  if (!item) return null;
  const [, name, Icon, text] = item;

  return (
    <div className="relative overflow-hidden rounded-2xl bg-navy p-6 text-white sm:p-8">
      <svg aria-hidden viewBox="0 0 320 160" className="absolute -right-4 top-0 hidden h-full sm:block">
        <path d="M0 140 C60 130 80 70 140 80 S230 60 320 10" fill="none" stroke="#16C7C2" strokeWidth="3" />
        <path d="M0 160 C80 150 110 100 180 110 S260 90 320 50" fill="none" stroke="#1457D9" strokeWidth="3" />
        {[[140, 80], [230, 57], [180, 110]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="6" fill="#fff" />)}
      </svg>
      <div className="relative flex items-center gap-4">
        <span className="grid size-16 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-brand to-teal"><Icon size={30} aria-hidden /></span>
        <div>
          <h1 className="text-2xl font-extrabold">{name}</h1>
          <p className="mt-1 text-sm text-white/75">{text}</p>
        </div>
      </div>
    </div>
  );
}
