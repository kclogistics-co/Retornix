import Link from "next/link";
import { notFound } from "next/navigation";
import { legal, legalReady } from "@/config/legal";

export const metadata = { title: "Tratamiento de datos | RETORNIX" };

export default function Page() {
  if (!legalReady) notFound();
  const blocks = [
    ["Responsable", `${legal.name}, identificado con ${legal.id}, ${legal.city}. Correo: ${legal.email}.`],
    ["Datos que recogemos", "Nombre, empresa, correo, teléfono, sector, volumen aproximado de pedidos y el mensaje que escribas."],
    ["Finalidad", "Atender tu solicitud de demostración y contactarte sobre RETORNIX. No vendemos tus datos."],
    ["Proveedores", "Usamos Supabase para almacenar los datos y Vercel para alojar el sitio. Pueden procesarlos fuera de Colombia."],
    ["Tus derechos", "Conocer, actualizar, rectificar y suprimir tus datos, pedir prueba de la autorización, revocarla y presentar quejas ante la Superintendencia de Industria y Comercio."],
    ["Cómo ejercerlos", `Escribe a ${legal.email}. Las consultas se responden en máximo 10 días hábiles y los reclamos en máximo 15 días hábiles, prorrogables según la ley.`],
    ["Conservación", "Guardamos los datos mientras sean necesarios para la finalidad indicada o hasta que pidas su supresión, salvo obligación legal."],
  ];
  return (
    <main className="mx-auto max-w-3xl px-5 py-16">
      <Link href="/" className="font-bold text-brand">← Volver al inicio</Link>
      <h1 className="mt-6 text-3xl font-extrabold">Política de tratamiento de datos personales</h1>
      {blocks.map(([t, x]) => <section key={t} className="mt-8"><h2 className="text-lg font-extrabold">{t}</h2><p className="mt-2 leading-7 text-muted">{x}</p></section>)}
    </main>
  );
}
