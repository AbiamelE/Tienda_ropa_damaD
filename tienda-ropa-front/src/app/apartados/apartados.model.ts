export interface Apartado {
  id?: number;
  cliente?: { id: number; nombre: string; telefono?: string };
  fecha?: string;
  fechaLimite?: string;
  total: number;
  estatus?: string;
  abonos?: Abono[];
}

export interface Abono {
  id?: number;
  apartado?: { id: number };
  monto: number;
  metodoPago?: 'EFECTIVO' | 'TARJETA';
  fecha?: string;
}
