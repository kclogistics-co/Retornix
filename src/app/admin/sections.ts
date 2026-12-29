import { LayoutDashboard, Building2, ShieldCheck, CreditCard, Receipt, Undo2, ChartColumn, Plug, Truck, Sparkles, Megaphone, LifeBuoy, Bell, ClipboardList, Settings, type LucideIcon } from "lucide-react";

type Item = [slug: string, name: string, icon: LucideIcon, text: string];

export const groups: { title: string; items: Item[] }[] = [
  { title: "Panel principal", items: [
    ["", "Panel general", LayoutDashboard, "Resumen de la plataforma."],
    ["empresas", "Empresas y clientes", Building2, "Empresas registradas, sus planes y actividad."],
    ["usuarios", "Usuarios y permisos", ShieldCheck, "Accesos, roles y estado de cada cuenta."],
    ["suscripciones", "Suscripciones y planes", CreditCard, "Planes, precios, límites y renovaciones."],
    ["facturacion", "Facturación y pagos", Receipt, "Cobros, facturas y reembolsos."],
  ] },
  { title: "Operaciones", items: [
    ["devoluciones", "Gestión de devoluciones", Undo2, "Supervisión de devoluciones por empresa."],
    ["analitica", "Analítica y rentabilidad", ChartColumn, "Pérdidas, recuperación y motivos frecuentes."],
    ["integraciones", "Integraciones", Plug, "Conexiones con tiendas y servicios externos."],
    ["proveedores", "Proveedores y transportadoras", Truck, "Directorio e historial de incidencias."],
    ["ia", "Inteligencia artificial", Sparkles, "Proveedores, consumo y límites de uso."],
  ] },
  { title: "Administración", items: [
    ["anuncios", "Administrar anuncios", Megaphone, "Publicaciones para el panel de los clientes."],
    ["soporte", "Soporte y tickets", LifeBuoy, "Consultas y problemas de los usuarios."],
    ["notificaciones", "Notificaciones", Bell, "Avisos y comunicados para los clientes."],
    ["reportes", "Reportes y auditoría", ClipboardList, "Informes y registro de acciones."],
    ["configuracion", "Configuración general", Settings, "Datos y parámetros de la plataforma."],
  ] },
];
export const sections = groups.flatMap((g) => g.items);
