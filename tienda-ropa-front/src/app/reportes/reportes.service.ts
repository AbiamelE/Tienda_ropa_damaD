import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { VentaPeriodo, ProductoVendido, ClienteFrecuente, ResumenFinanciero } from './reportes.model';

@Injectable({ providedIn: 'root' })
export class ReportesService {
  private http = inject(HttpClient);
  private base = '/api/reportes';

  ventasPorPeriodo(inicio: string, fin: string, periodo: string): Observable<VentaPeriodo[]> {
    const params = new HttpParams()
      .set('fechaInicio', inicio)
      .set('fechaFin', fin)
      .set('periodo', periodo);
    return this.http.get<VentaPeriodo[]>(this.base + '/ventas-por-periodo', { params });
  }

  productosMasVendidos(limite: number = 10): Observable<ProductoVendido[]> {
    return this.http.get<ProductoVendido[]>(this.base + '/productos-mas-vendidos', {
      params: new HttpParams().set('limite', limite)
    });
  }

  clientesFrecuentes(limite: number = 10): Observable<ClienteFrecuente[]> {
    return this.http.get<ClienteFrecuente[]>(this.base + '/clientes-frecuentes', {
      params: new HttpParams().set('limite', limite)
    });
  }

  resumenFinanciero(inicio: string, fin: string): Observable<ResumenFinanciero> {
    const params = new HttpParams()
      .set('fechaInicio', inicio)
      .set('fechaFin', fin);
    return this.http.get<ResumenFinanciero>(this.base + '/resumen-financiero', { params });
  }
}
