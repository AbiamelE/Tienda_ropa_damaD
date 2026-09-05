import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { VentaRequest, VentaResponse } from './ventas.model';

@Injectable({ providedIn: 'root' })
export class VentasService {
  private http = inject(HttpClient);
  private base = '/api/ventas';

  crear(venta: VentaRequest): Observable<number> {
    return this.http.post<number>(this.base, venta);
  }

  obtener(id: number): Observable<VentaResponse> {
    return this.http.get<VentaResponse>(`${this.base}/${id}`);
  }

  buscarPorFechas(filtros: { fecha?: string; desde?: string; hasta?: string }): Observable<VentaResponse[]> {
    let params = new HttpParams();
    if (filtros.fecha) params = params.set('fecha', filtros.fecha);
    if (filtros.desde) params = params.set('desde', filtros.desde);
    if (filtros.hasta) params = params.set('hasta', filtros.hasta);
    return this.http.get<VentaResponse[]>(`${this.base}/buscar`, { params });
  }
}
