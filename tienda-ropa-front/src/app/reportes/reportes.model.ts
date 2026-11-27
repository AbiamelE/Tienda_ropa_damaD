export interface VentaPeriodo {
  label: string;
  cantidad: number;
  total: number;
  abonos: number;
  ingresos: number;
}

export interface ProductoVendido {
  varianteId: number;
  producto: string;
  talla?: string;
  color?: string;
  cantidad: number;
  total: number;
}

export interface ClienteFrecuente {
  clienteId: number;
  nombre: string;
  ventas: number;
  total: number;
}

export interface ResumenFinanciero {
  totalVentas: number;
  totalAbonos: number;
  saldoPendiente: number;
}
