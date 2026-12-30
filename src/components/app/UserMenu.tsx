import { signOut } from "../../app/ingresar/actions";
import { ClearCache } from "./ClearCache";
import { ThemeItem } from "./ThemeItem";
import { MenuLink } from "./MenuLink";
import { createClient } from "@/lib/supabase/server";

const links = [
  ["/panel/perfil", "Mi perfil"],
  ["/panel/configuracion#foto", "Cambiar foto o logo"],
  ["/panel/perfil#clave", "Cambiar contrase\u00f1a"],
  ["/panel/configuracion", "Configuraci\u00f3n"],
  ["/panel/soporte", "Soporte"],
];
const item = "block w-full px-4 py-2 text-left text-sm text-slate-700 hover:bg-slate-100";

export async function UserMenu() {
  const db = await createClient();
  const { data } = await db.auth.getUser();
  const name = String(data.user?.user_metadata?.firstName || data.user?.email?.split("@")[0] || "Usuario");
  const { data: company } = await db.from("companies").select("logo").limit(1).maybeSingle();
  return (
    <details className="relative">
      <summary className="flex cursor-pointer list-none items-center gap-2 text-sm font-bold text-slate-700">
        {company?.logo ? <img src={company.logo} alt="" className="size-9 rounded-full border border-slate-200 bg-[#ffffff] object-contain" /> : <span className="flex size-8 items-center justify-center rounded-full bg-brand text-white">{name[0].toUpperCase()}</span>}
        {name}
        <span aria-hidden>&#9662;</span>
      </summary>
      <div className="absolute right-0 z-50 mt-2 w-56 rounded-xl border border-slate-200 bg-white py-2 shadow-xl">
        {links.map(([href, text]) => <MenuLink key={href} href={href} className={item}>{text}</MenuLink>)}
        <ThemeItem className={item} />
        <ClearCache className={item} />
        <form action={signOut}>
          <button className={item}>Cerrar sesi&oacute;n</button>
        </form>
      </div>
    </details>
  );
}