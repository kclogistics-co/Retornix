// Completa los cuatro datos. Mientras falte alguno, el formulario no recibe solicitudes.
export const legal = {
  name: "",  // razón social o nombre del responsable
  id: "",    // NIT o cédula
  email: "", // correo para consultas y reclamos
  city: "",  // dirección y ciudad
};
export const legalReady = Object.values(legal).every(Boolean);
