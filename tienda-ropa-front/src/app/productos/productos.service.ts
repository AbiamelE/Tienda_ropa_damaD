import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Producto, Familia, Variante, Inventario, MovimientoInv } from './productos.model';

@Injectable({ providedIn: 'root' })
export class ProductosService {
  private http = inject(HttpClient);
  private baseProd = '/api/productos';
  private baseFam = '/api/familias';

  // Familias
  listarFamilias(): Observable<Familia[]> {
    return this.http.get<Familia[]>(this.baseFam);
  }
  crearFamilia(familia: Familia): Observable<Familia> {
    return this.http.post<Familia>(this.baseFam, familia);
  }
  eliminarFamilia(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseFam}/${id}`);
  }

  // Productos
  listarProductos(): Observable<Producto[]> {
    return this.http.get<Producto[]>(this.baseProd);
  }
  crearProducto(producto: Producto): Observable<Producto> {
    return this.http.post<Producto>(this.baseProd, producto);
  }

  // Variantes
  listarVariantes(idProducto: number): Observable<Variante[]> {
    return this.http.get<Variante[]>(`${this.baseProd}/${idProducto}/variantes`);
  }
  crearVariante(idProducto: number, variante: Variante, stockInicial?: number): Observable<Variante> {
    let params = new HttpParams();
    if (stockInicial !== undefined) params = params.set('stockInicial', stockInicial);
    return this.http.post<Variante>(`${this.baseProd}/${idProducto}/variantes`, variante, { params });
  }

  // Inventario
  ajustarStock(idVariante: number, delta: number): Observable<Inventario> {
    const params = new HttpParams().set('delta', delta);
    return this.http.post<Inventario>(`${this.baseProd}/inventario/${idVariante}/ajustar`, null, { params });
  }

  // Movimientos
  getMovimientos(idProducto: number, tipo?: string, desde?: string, hasta?: string): Observable<MovimientoInv[]> {
    let params = new HttpParams();
    if (tipo) params = params.set('tipo', tipo);
    if (desde) params = params.set('desde', desde);
    if (hasta) params = params.set('hasta', hasta);
    return this.http.get<MovimientoInv[]>(`${this.baseProd}/${idProducto}/movimientos`, { params });
  }
}
