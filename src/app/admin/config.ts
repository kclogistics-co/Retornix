export const forms: Record<string, { table: string; fields: [name: string, label: string, type: "text" | "number"][] }> = {
  suscripciones: { table: "admin_plans", fields: [["name", "Nombre del plan", "text"], ["price", "Precio mensual COP", "number"], ["order_limit", "Límite de pedidos", "number"]] },
  proveedores: { table: "admin_providers", fields: [["name", "Nombre", "text"], ["service", "Tipo de servicio", "text"], ["contact", "Contacto", "text"]] },
  notificaciones: { table: "admin_notices", fields: [["title", "Título", "text"], ["body", "Mensaje", "text"]] },
};

export const reports = ["empresas", "usuarios", "devoluciones", "analitica", "reportes"];

export const notes: Record<string, [text: string, href?: string, link?: string]> = {
  facturacion: ["No hay pagos registrados. Para cobrar hay que conectar una pasarela como Mercado Pago o Wompi."],
  integraciones: ["Ninguna integración tiene conexión automática todavía.", "/panel/integraciones", "Ver requisitos de cada una"],
  ia: ["No hay un proveedor de IA administrable. La clave se configura en Vercel como ANTHROPIC_API_KEY, nunca en esta pantalla."],
  anuncios: ["Los anuncios se publican desde el Inicio del panel.", "/panel", "Administrar anuncios"],
  configuracion: ["Moneda: COP. Zona horaria: America/Bogota. Estos valores todavía no se pueden cambiar aquí.", "/panel/configuracion", "Configuración de tu empresa"],
};
