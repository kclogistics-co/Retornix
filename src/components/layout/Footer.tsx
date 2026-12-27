import Image from "next/image";

const columns = {
  Plataforma: ["Visión general", "Gestión de pedidos", "Devoluciones", "Reclamaciones", "Inteligencia financiera", "Automatizaciones"],
  Soluciones: ["E-commerce", "Distribuidores", "Operaciones logísticas", "Gestión comercial", "Recuperación de rentabilidad"],
  Recursos: ["Preguntas frecuentes", "Centro de ayuda", "Contacto", "Solicitar demostración"],
  Empresa: ["Sobre RETORNIX", "Contacto comercial", "Política de privacidad", "Tratamiento de datos", "Términos y condiciones"],
};

async function currentYear() {
  "use cache";
  return new Date().getFullYear();
}

export default async function Footer() {
  return (
    <footer className="bg-navy text-white">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-16 sm:grid-cols-2 lg:grid-cols-[1.6fr_repeat(4,1fr)]">
        <div>
          <Image src="/brand/logo-blanco.png" alt="RETORNIX" width={220} height={41} />
          <p className="mt-4 text-sm font-bold">Returns &amp; Revenue Intelligence.</p>
          <p className="text-sm font-bold text-teal">Detecta pérdidas. Recupera rentabilidad.</p>
          <p className="mt-4 max-w-xs text-sm leading-7 text-white/60">Inteligencia operativa y financiera para empresas que buscan controlar sus pérdidas, optimizar sus procesos y proteger su rentabilidad.</p>
        </div>
        {Object.entries(columns).map(([title, items]) => (
          <div key={title}>
            <h3 className="text-sm font-extrabold">{title}</h3>
            {/* Pasan a ser enlaces cuando exista cada página o sección */}
            <ul className="mt-4 space-y-3 text-sm text-white/55">{items.map((i) => <li key={i}>{i === "Preguntas frecuentes" ? <a href="/#preguntas" className="hover:text-teal">{i}</a> : i === "Solicitar demostración" ? <a href="/#contacto" className="hover:text-teal">{i}</a> : i}</li>)}</ul>
          </div>
        ))}
      </div>
      <p className="border-t border-white/10 px-5 py-6 text-center text-sm text-white/50">© {await currentYear()} RETORNIX. Todos los derechos reservados.</p>
    </footer>
  );
}
