import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Apartado, Abono } from './apartados.model';

@Injectable({ providedIn: 'root' })
export class ApartadosService {
  private http = inject(HttpClient);
  private base = '/api/apartados';

  listar(): Observable<Apartado[]> {
    return this.http.get<Apartado[]>(this.base);
  }

  obtener(id: number): Observable<Apartado> {
    return this.http.get<Apartado>(this.base + '/' + id);
  }

  crear(idCliente: number | null, total: number): Observable<Apartado> {
    let params = new HttpParams().set('total', total);
    if (idCliente) params = params.set('idCliente', idCliente);
    return this.http.post<Apartado>(this.base, null, { params });
  }

  abonar(idApartado: number, monto: number, metodoPago: string): Observable<Abono> {
    const params = new HttpParams()
      .set('monto', monto)
      .set('metodoPago', metodoPago);
    return this.http.post<Abono>(this.base + '/' + idApartado + '/abonos', null, { params });
  }

  saldo(idApartado: number): Observable<number> {
    return this.http.get<number>(this.base + '/' + idApartado + '/saldo');
  }

  cancelar(idApartado: number): Observable<void> {
    return this.http.post<void>(this.base + '/' + idApartado + '/cancelar', null);
  }
}
