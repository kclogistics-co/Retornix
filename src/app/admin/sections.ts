export const groups = [
  { title: "Panel principal", items: [["", "Panel general"], ["empresas", "Empresas y clientes"], ["usuarios", "Usuarios y permisos"], ["suscripciones", "Suscripciones y planes"], ["facturacion", "Facturación y pagos"]] },
  { title: "Operaciones", items: [["devoluciones", "Gestión de devoluciones"], ["analitica", "Analítica y rentabilidad"], ["integraciones", "Integraciones"], ["proveedores", "Proveedores y transportadoras"], ["ia", "Inteligencia artificial"]] },
  { title: "Administración", items: [["anuncios", "Administrar anuncios"], ["soporte", "Soporte y tickets"], ["notificaciones", "Notificaciones"], ["reportes", "Reportes y auditoría"], ["configuracion", "Configuración general"]] },
];
export const sections = groups.flatMap((g) => g.items);
