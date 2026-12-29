export const kinds = { carrusel: "Carrusel grande", anuncio: "Aviso corto", actualizacion: "Nueva actualización", proveedor: "Proveedor destacado" };
export type Banner = { id: string; kind: keyof typeof kinds; title: string; body: string; image_url: string; link_url: string; button: string; active: boolean };
