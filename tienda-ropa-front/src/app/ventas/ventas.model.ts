export interface VentaRequest {
  cliente?: { id: number };
  detalles: VentaDetRequest[];
}

export interface VentaDetRequest {
  variante: { id: number };
  cantidad: number;
  precio: number;
}

export interface VentaResponse {
  id: number;
  fecha: string;
  cliente?: { id: number; nombre: string };
  usuario?: { id: number; nombre: string };
  total: number;
  detalles: VentaDetResponse[];
}

export interface VentaDetResponse {
  id: number;
  variante: {
    id: number;
    talla?: string;
    color?: string;
    codigoBarras?: string;
    producto?: { id: number; sku: string; descripcion: string };
  };
  cantidad: number;
  precio: number;
}

export interface LineaVenta {
  varianteId: number;
  sku: string;
  descripcion: string;
  talla?: string;
  color?: string;
  cantidad: number;
  precio: number;
}
