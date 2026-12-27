import type { Metadata } from "next";
import "@fontsource-variable/manrope";
import "./globals.css";

export const metadata: Metadata = {
  title: "RETORNIX | Gestión de devoluciones y rentabilidad",
  description: "Plataforma en desarrollo para controlar devoluciones, reclamaciones y pérdidas comerciales.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es-CO">
      <body className="bg-white font-sans text-navy antialiased">{children}</body>
    </html>
  );
}
