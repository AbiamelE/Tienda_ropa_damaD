import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Notificacion } from './notificaciones.model';

@Injectable({ providedIn: 'root' })
export class NotificacionesService {
  private http = inject(HttpClient);
  private base = '/api/notificaciones';

  listar(): Observable<Notificacion[]> {
    return this.http.get<Notificacion[]>(this.base);
  }

  contar(): Observable<number> {
    return this.http.get<number>(this.base + '/contar');
  }
}
