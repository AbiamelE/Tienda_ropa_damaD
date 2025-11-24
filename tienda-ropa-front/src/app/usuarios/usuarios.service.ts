import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { map, Observable } from 'rxjs';
import { Usuario, Rol, UsuarioRol } from './usuariomodel';

@Injectable({ providedIn: 'root' })
export class UsuariosService {
  private http = inject(HttpClient);
  private base = '/api/usuarios';

  // ---- Usuarios ----
  listar(): Observable<Usuario[]> {
    return this.http.get<Usuario[]>(this.base);
  }

  crear(usuario: Usuario, password: string): Observable<Usuario> {
    const params = new HttpParams().set('password', password);
    return this.http.post<Usuario>(this.base, usuario, { params });
  }

  actualizar(id: number, usuario: Partial<Usuario>): Observable<Usuario> {
    return this.http.put<Usuario>(`${this.base}/${id}`, usuario);
  }

  eliminar(id: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/${id}`);
  }

  actualizarPassword(id: number, password: string): Observable<void> {
    const params = new HttpParams().set('password', password);
    return this.http.post<void>(`${this.base}/${id}/password`, null, { params });
  }

  // ---- Roles ----
  roles(): Observable<Rol[]> {
    return this.http.get<Rol[]>(`${this.base}/roles`);
  }
  crearRol(rol: Rol): Observable<Rol> {
    return this.http.post<Rol>(`${this.base}/roles`, rol);
  }

  // ---- Asignación ----
  rolesDeUsuario(idUsuario: number): Observable<UsuarioRol[]> {
    return this.http.get<UsuarioRol[]>(`${this.base}/${idUsuario}/roles`);
  }
  asignarRol(idUsuario: number, idRol: number): Observable<void> {
    return this.http.post<void>(`${this.base}/${idUsuario}/roles/${idRol}`, null);
  }
  quitarRol(idUsuario: number, idRol: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/${idUsuario}/roles/${idRol}`);
  }

  // ---- Helper ----
  rolesIdsDeUsuario(idUsuario: number): Observable<number[]> {
    return this.rolesDeUsuario(idUsuario).pipe(
      map(rels => rels
        .map(r => (r.rol as Rol)?.id ?? (r as any).idRol ?? (r as any).id)
        .filter((x: any) => typeof x === 'number') as number[])
    );
  }
}