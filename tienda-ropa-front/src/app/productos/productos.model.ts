export interface Familia {
  id?: number;
  nombre: string;
}

export interface Producto {
  id?: number;
  sku: string;
  descripcion: string;
  familia?: Familia;
  activo?: boolean;
}

export interface Variante {
  id?: number;
  producto?: Producto;
  talla?: string;
  color?: string;
  codigoBarras?: string;
}

export interface Inventario {
  idVariante?: number;
  variante?: Variante;
  existencias?: number;
  min?: number;
  max?: number;
}

export interface VarianteConInventario {
  variante: Variante;
  inventario: Inventario;
}

export interface MovimientoInv {
  id: number;
  tipo: string;
  variante: { id: number; talla?: string; color?: string; codigoBarras?: string };
  cantidad: number;
  fecha: string;
}
