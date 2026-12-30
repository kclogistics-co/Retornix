export const statuses = {
  pendiente: "Pendiente", confirmado: "Confirmado", en_camino: "En camino", entregado: "Entregado",
  no_entregado: "No entregado", devuelto: "Devuelto", cancelado: "Cancelado",
};

// Estados de la transportadora: guardan el texto en carrier_state y el estado general en status.
export const carrierStates: Record<string, [name: string, status: keyof typeof statuses]> = {
  "GUIA_GENERADA": ["Guía generada", "pendiente"],
  "EN REPARTO": ["En reparto", "en_camino"],
  "NOVEDAD": ["Novedad", "no_entregado"],
  "RECLAME EN OFICINA": ["Reclamar en oficina", "en_camino"],
  "ULTIMO AVISO": ["Último aviso", "en_camino"],
  "GUIA_ANULADA": ["Guía cancelada", "cancelado"],
};
