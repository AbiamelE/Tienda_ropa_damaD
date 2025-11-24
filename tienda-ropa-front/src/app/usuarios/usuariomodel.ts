export interface Usuario {
  id?: number;
  nombre: string;
  email: string;
  activo?: boolean;
  hashPwd?: string; // viene en el JSON, no lo mostramos
}

export interface Rol {
  id?: number;
  nombre: string;
}

export interface UsuarioRol {
  id?: number;
  usuario: Usuario | { id: number };
  rol: Rol | { id: number };
}
