import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, Validators, FormControl } from '@angular/forms';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';
import { forkJoin } from 'rxjs';
import { ProductosService } from './productos.service';
import { Producto, Familia, Variante, Inventario, MovimientoInv } from './productos.model';
import { NotifyService } from '../shared/notify.service';
import { PaginationService } from '../shared/pagination.service';
import { PaginationComponent } from '../shared/pagination.component';

@Component({
  selector: 'app-productos',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, PaginationComponent],
  template: `
    <section class="head">
      <h2>Gestión de Productos</h2>
      <div class="actions">
        <button class="btn" (click)="abrirNuevoProducto()">+ Nuevo Producto</button>
        <button class="btn ghost" (click)="abrirFamilias()">📂 Familias</button>
        <button class="btn ghost" (click)="recargar()">↻ Actualizar</button>
      </div>
    </section>

    <div class="search-section">
      <input type="text" class="search-input" placeholder="Buscar por SKU o descripción..."
        [formControl]="searchControl" />
      <span class="search-info" *ngIf="filtrados().length !== productos().length">
        {{ filtrados().length }} de {{ productos().length }} coincidencias
      </span>
    </div>

    <div *ngIf="cargando()" class="loading">⟳ Cargando productos...</div>
    <div *ngIf="error() as err" class="error-banner">{{ err }}</div>

    <div class="table-container" *ngIf="!cargando() && filtrados().length > 0">
      <div class="table">
        <div class="trow thead">
          <div class="col-expand"></div>
          <div class="col-sku">SKU</div>
          <div class="col-desc">Descripción</div>
          <div class="col-fam">Familia</div>
          <div class="col-activo">Estado</div>
        </div>

        <ng-container *ngFor="let prod of paginatedProductos(); trackBy: trackProductoId">
          <div class="trow" [class.expanded]="productoExpandido() === prod.id" (click)="toggleExpandir(prod)">
            <div class="col-expand">{{ productoExpandido() === prod.id ? '▼' : '▶' }}</div>
            <div class="col-sku">{{ prod.sku }}</div>
            <div class="col-desc">{{ prod.descripcion }}</div>
            <div class="col-fam">{{ prod.familia?.nombre || '—' }}</div>
            <div class="col-activo">
              <span class="badge" [class.active]="prod.activo !== false">
                {{ prod.activo !== false ? 'Activo' : 'Inactivo' }}
              </span>
            </div>
          </div>

          <div class="detail-row" *ngIf="productoExpandido() === prod.id">
            <div class="detail-inner">
              <div class="mini-tabs">
                <button class="mtab" [class.on]="movSubTab==='variantes'" (click)="movSubTab='variantes'">📋 Variantes</button>
                <button class="mtab" [class.on]="movSubTab==='movimientos'" (click)="cambiarMovTab(prod.id!)">📦 Movimientos</button>
              </div>

              <!-- TAB: VARIANTES -->
              <ng-container *ngIf="movSubTab==='variantes'">
                <div class="detail-head">
                  <strong>Variantes de {{ prod.sku }}</strong>
                  <button class="btn-mini" (click)="abrirNuevaVariante(prod); $event.stopPropagation()">
                    + Agregar Variante
                  </button>
                </div>

                <div *ngIf="variantesCargando[prod.id!]" class="loading-sm">⟳ Cargando variantes...</div>

                <div class="vartable" *ngIf="!variantesCargando[prod.id!] && variantesPorProducto(prod.id!).length === 0">
                  <span class="sin-variantes">Sin variantes aún</span>
                </div>

                <div class="vartable" *ngIf="variantesPorProducto(prod.id!).length > 0">
                  <div class="vtrow vthead">
                    <div class="vt-talla">Talla</div>
                    <div class="vt-color">Color</div>
                    <div class="vt-cb">Código Barras</div>
                    <div class="vt-stock">Stock</div>
                    <div class="vt-actions">Acciones</div>
                  </div>
                  <div class="vtrow" *ngFor="let item of variantesPorProducto(prod.id!); trackBy: trackVarianteId">
                    <div class="vt-talla">{{ item.variante.talla || '—' }}</div>
                    <div class="vt-color">{{ item.variante.color || '—' }}</div>
                    <div class="vt-cb">{{ item.variante.codigoBarras || '—' }}</div>
                    <div class="vt-stock">
                      <span class="stock-val" [class.stock-bajo]="item.inventario.existencias !== undefined && item.inventario.existencias <= 3">
                        {{ item.inventario.existencias ?? 0 }}
                      </span>
                      <button class="btn-tiny" (click)="ajustarStock(item.variante.id!, -1); $event.stopPropagation()" title="Restar 1">−</button>
                      <button class="btn-tiny" (click)="ajustarStock(item.variante.id!, 1); $event.stopPropagation()" title="Sumar 1">+</button>
                      <button class="btn-tiny adj" (click)="abrirAjusteStock(item.variante.id!, item.inventario.existencias ?? 0); $event.stopPropagation()" title="Ajustar cantidad">✎</button>
                    </div>
                    <div class="vt-actions"></div>
                  </div>
                </div>
              </ng-container>

              <!-- TAB: MOVIMIENTOS -->
              <ng-container *ngIf="movSubTab==='movimientos'">
                <div class="mov-filtros">
                  <select [(ngModel)]="movFiltroTipo">
                    <option value="">Todos los tipos</option>
                    <option value="VENTA">Venta</option>
                    <option value="AJUSTE">Ajuste</option>
                    <option value="COMPRA">Compra</option>
                  </select>
                  <input type="date" [(ngModel)]="movFiltroDesde" placeholder="Desde" />
                  <input type="date" [(ngModel)]="movFiltroHasta" placeholder="Hasta" />
                  <button class="btn-tiny" (click)="cargarMovimientos(prod.id!)">Filtrar</button>
                </div>

                <div *ngIf="movCargando" class="loading-sm">⟳ Cargando movimientos...</div>

                <div class="vartable" *ngIf="!movCargando && movimientos.length === 0">
                  <span class="sin-variantes">Sin movimientos registrados</span>
                </div>

                <div class="vartable mov-table" *ngIf="!movCargando && movimientos.length > 0">
                  <div class="vtrow vthead">
                    <div class="mv-fecha">Fecha</div>
                    <div class="mv-tipo">Tipo</div>
                    <div class="mv-variante">Variante</div>
                    <div class="mv-cant">Cantidad</div>
                  </div>
                  <div class="vtrow" *ngFor="let m of movimientos; trackBy: trackMovId">
                    <div class="mv-fecha">{{ m.fecha | date:'dd/MM/yyyy HH:mm' }}</div>
                    <div class="mv-tipo"><span class="mov-badge" [class.venta]="m.tipo==='VENTA'" [class.ajuste]="m.tipo==='AJUSTE'" [class.compra]="m.tipo==='COMPRA'">{{ m.tipo }}</span></div>
                    <div class="mv-variante">{{ m.variante.talla || '—' }}{{ m.variante.talla && m.variante.color ? ' / ' : '' }}{{ m.variante.color || '—' }}</div>
                    <div class="mv-cant">{{ m.cantidad }}</div>
                  </div>
                </div>
              </ng-container>
            </div>
          </div>
        </ng-container>
      </div>

      <app-pagination
        [currentPage]="pagination.currentPage()"
        [totalPages]="totalPages()"
        [totalItems]="productos().length"
        [pageSize]="pagination.pageSize()"
        (previousPage$)="pagination.previousPage()"
        (nextPage$)="pagination.nextPage()"
        (goToPage$)="pagination.goToPage($event)"
        (pageSizeChange$)="onPageSizeChange($event)"
      ></app-pagination>
    </div>

    <div *ngIf="!cargando() && filtrados().length === 0" class="no-results">
      {{ productos().length === 0 ? 'No hay productos' : 'Sin resultados para tu búsqueda' }}
    </div>

    <div class="modal" *ngIf="mostrarFormProducto()" (click)="cerrarFormProducto()">
      <div class="card" (click)="$event.stopPropagation()">
        <h3>Nuevo Producto</h3>
        <form [formGroup]="prodForm" (ngSubmit)="guardarProducto()" autocomplete="off">
          <label> SKU *<input type="text" formControlName="sku" placeholder="Ej: VST-001" />
            <span class="field-error" *ngIf="prodForm.get('sku')?.hasError('required') && prodForm.get('sku')?.touched">Obligatorio</span>
          </label>
           <label> Descripción *<input type="text" formControlName="descripcion" />
             <span class="field-error" *ngIf="prodForm.get('descripcion')?.hasError('required') && prodForm.get('descripcion')?.touched">Obligatorio</span>
           </label>
           <label> Precio de venta *<input type="number" formControlName="precio" min="0.01" step="0.01" placeholder="$ 0.00" />
             <span class="field-error" *ngIf="prodForm.get('precio')?.hasError('required') && prodForm.get('precio')?.touched">Obligatorio</span>
           </label>
          <label> Familia
            <select formControlName="familiaId">
              <option [value]="">Sin familia</option>
              <option *ngFor="let fam of familias()" [value]="fam.id">{{ fam.nombre }}</option>
            </select>
          </label>
          <div class="form-actions">
            <button type="button" class="btn ghost" (click)="cerrarFormProducto()">Cancelar</button>
            <button type="submit" class="btn" [disabled]="prodForm.invalid || guardandoProd()">
              {{ guardandoProd() ? 'Guardando...' : 'Guardar' }}
            </button>
          </div>
        </form>
      </div>
    </div>

    <div class="modal" *ngIf="mostrarFormVariante()" (click)="cerrarFormVariante()">
      <div class="card" (click)="$event.stopPropagation()">
        <h3>Nueva Variante</h3>
        <p class="text-muted" *ngIf="productoParaVariante() as pp">Para: <strong>{{ pp.sku }} — {{ pp.descripcion }}</strong></p>
        <form [formGroup]="varForm" (ngSubmit)="guardarVariante()" autocomplete="off">
          <label> Talla <input type="text" formControlName="talla" placeholder="Ej: CH, M, G, 2XL" /></label>
          <label> Color <input type="text" formControlName="color" placeholder="Ej: Rojo, Azul" /></label>
          <label> Código de Barras <input type="text" formControlName="codigoBarras" /></label>
          <label> Stock Inicial <input type="number" formControlName="stockInicial" min="0" /></label>
          <div class="form-actions">
            <button type="button" class="btn ghost" (click)="cerrarFormVariante()">Cancelar</button>
            <button type="submit" class="btn" [disabled]="varForm.invalid || guardandoVar()">
              {{ guardandoVar() ? 'Guardando...' : 'Guardar' }}
            </button>
          </div>
        </form>
      </div>
    </div>

    <div class="modal" *ngIf="mostrarAjusteStock()" (click)="cerrarAjusteStock()">
      <div class="card sm" (click)="$event.stopPropagation()">
        <h3>Ajustar Stock</h3>
        <p>Stock actual: <strong>{{ stockActual() }}</strong></p>
        <form [formGroup]="ajusteForm" (ngSubmit)="confirmarAjusteStock()">
          <label> Nuevo stock
            <input type="number" formControlName="nuevoStock" min="0" />
          </label>
          <div class="form-actions">
            <button type="button" class="btn ghost" (click)="cerrarAjusteStock()">Cancelar</button>
            <button type="submit" class="btn" [disabled]="ajusteForm.invalid">Ajustar</button>
          </div>
        </form>
      </div>
    </div>

    <div class="modal" *ngIf="mostrarFamilias()" (click)="cerrarFamilias()">
      <div class="card" (click)="$event.stopPropagation()">
        <h3>Gestión de Familias</h3>
        <div class="fam-crear">
          <input type="text" [(ngModel)]="nuevaFamiliaNombre" placeholder="Nombre de la familia"
            (keydown.enter)="guardarFamilia()" />
          <button class="btn" (click)="guardarFamilia()" [disabled]="!nuevaFamiliaNombre.trim()">Agregar</button>
        </div>
        <div class="fam-list">
          <div class="fam-item" *ngFor="let fam of familias()">
            <span>{{ fam.nombre }}</span>
            <button class="btn-tiny danger" (click)="eliminarFamilia(fam)" title="Eliminar">🗑️</button>
          </div>
          <div *ngIf="familias().length === 0" class="text-muted">Sin familias registradas</div>
        </div>
        <div class="form-actions">
          <button type="button" class="btn ghost" (click)="cerrarFamilias()">Cerrar</button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .head { display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px; flex-wrap: wrap; gap: 16px; }
    h2 { margin: 0; font-size: 28px; color: #1d1d1d; }
    .actions { display: flex; gap: 10px; }
    .btn { padding: 10px 16px; background: #8e6cc6; color: #fff; border: none; border-radius: 8px; cursor: pointer; font-weight: 500; transition: all 0.2s; }
    .btn:hover { background: #7b59b6; transform: translateY(-2px); box-shadow: 0 4px 12px rgba(142,108,198,0.3); }
    .btn.ghost { background: transparent; color: #8e6cc6; border: 1px solid rgba(0,0,0,.12); }
    .btn.ghost:hover { background: rgba(142,108,198,0.1); transform: none; box-shadow: none; }
    .btn:disabled { opacity: 0.5; cursor: not-allowed; transform: none; box-shadow: none; }
    .search-section { display: flex; align-items: center; gap: 12px; margin-bottom: 20px; }
    .search-input { flex: 1; max-width: 400px; padding: 10px 14px; border: 1px solid rgba(0,0,0,.12); border-radius: 8px; font-size: 14px; }
    .search-input:focus { outline: none; border-color: #8e6cc6; box-shadow: 0 0 0 2px rgba(142,108,198,0.1); }
    .search-info { font-size: 12px; color: #999; }
    .loading, .error-banner { padding: 16px; border-radius: 8px; text-align: center; margin-bottom: 20px; }
    .loading { background: #f0f0f0; color: #666; }
    .error-banner { background: #fee; color: #c33; border: 1px solid #fcc; }
    .table-container { background: #fff; border-radius: 8px; border: 1px solid rgba(0,0,0,.08); overflow: hidden; margin-bottom: 20px; }
    .table { display: flex; flex-direction: column; }
    .trow { display: grid; grid-template-columns: 30px 100px 1fr 120px 80px; gap: 12px; padding: 12px; border-bottom: 1px solid rgba(0,0,0,.08); align-items: center; cursor: pointer; }
    .trow:last-child { border-bottom: none; }
    .trow:hover:not(.thead) { background: rgba(0,0,0,.02); }
    .trow.expanded { background: rgba(142,108,198,.05); border-bottom: none; }
    .thead { background: #f9f9f9; font-weight: 600; color: #666; font-size: 13px; text-transform: uppercase; cursor: default; }
    .col-expand { font-size: 12px; color: #999; text-align: center; }
    .badge { display: inline-block; padding: 4px 10px; border-radius: 12px; font-size: 12px; font-weight: 500; background: #fee; color: #c33; }
    .badge.active { background: #efe; color: #333; }
    .detail-row { border-bottom: 1px solid rgba(0,0,0,.08); background: #fafafe; }
    .detail-inner { padding: 12px 12px 12px 54px; }
    .detail-head { display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px; }
    .loading-sm { padding: 12px; text-align: center; color: #999; font-size: 13px; }
    .sin-variantes { color: #999; font-size: 13px; padding: 8px 0; display: block; }
    .vartable { display: flex; flex-direction: column; }
    .vtrow { display: grid; grid-template-columns: 60px 80px 1fr 160px 1fr; gap: 12px; padding: 8px 12px; align-items: center; font-size: 14px; border-bottom: 1px solid rgba(0,0,0,.04); }
    .vthead { font-weight: 600; color: #666; font-size: 12px; text-transform: uppercase; background: rgba(0,0,0,.02); border-radius: 6px; }
    .stock-val { font-weight: 600; margin-right: 8px; }
    .stock-val.stock-bajo { color: #c33; }
    .vt-stock { display: flex; align-items: center; gap: 4px; }
    .btn-tiny { padding: 2px 8px; border: 1px solid rgba(0,0,0,.12); background: #fff; border-radius: 4px; cursor: pointer; font-size: 12px; line-height: 1.4; }
    .btn-tiny:hover { background: #f0f0f0; }
    .btn-tiny.adj { color: #8e6cc6; border-color: rgba(142,108,198,.3); }
    .btn-tiny.danger { color: #c33; border-color: rgba(204,51,51,.2); }
    .btn-mini { padding: 6px 10px; background: #f0f0f0; border: none; border-radius: 6px; font-size: 12px; cursor: pointer; transition: all 0.2s; white-space: nowrap; }
    .btn-mini:hover { background: #e0e0e0; }
    .mini-tabs { display: flex; gap: 4px; margin-bottom: 12px; background: #f0f0f0; border-radius: 8px; padding: 3px; width: fit-content; }
    .mtab { padding: 6px 14px; border: none; background: transparent; border-radius: 6px; cursor: pointer; font-weight: 500; font-size: 13px; color: #666; transition: all .15s; }
    .mtab.on { background: #fff; color: #8e6cc6; box-shadow: 0 1px 4px rgba(0,0,0,.08); }
    .mov-filtros { display: flex; gap: 8px; align-items: center; margin-bottom: 12px; flex-wrap: wrap; }
    .mov-filtros select, .mov-filtros input { padding: 6px 10px; border: 1px solid rgba(0,0,0,.12); border-radius: 6px; font-size: 13px; background: #fff; }
    .mv-fecha { min-width: 130px; }
    .mv-tipo { min-width: 70px; }
    .mv-variante { min-width: 120px; }
    .mv-cant { text-align: right; min-width: 60px; }
    .mov-badge { display: inline-block; padding: 2px 8px; border-radius: 6px; font-size: 11px; font-weight: 600; background: #f0f0f0; color: #666; }
    .mov-badge.venta { background: #e3f2fd; color: #1565c0; }
    .mov-badge.ajuste { background: #fff3e0; color: #e65100; }
    .mov-badge.compra { background: #e8f5e9; color: #2e7d32; }
    .mov-table .vtrow { grid-template-columns: 130px 70px 1fr 60px; }
    .no-results { padding: 48px 20px; text-align: center; color: #999; background: #f9f9f9; border-radius: 8px; }
    .text-muted { color: #999; font-size: 13px; }
    .modal { position: fixed; inset: 0; background: rgba(0,0,0,.35); display: grid; place-items: center; z-index: 500; }
    .card { width: min(520px, 92vw); background: #fff; border-radius: 14px; padding: 20px; border: 1px solid rgba(0,0,0,.08); box-shadow: 0 18px 40px rgba(0,0,0,.25); }
    .card.sm { width: min(380px, 92vw); }
    .card h3 { margin: 0 0 16px; }
    label { display: grid; gap: 4px; margin: 12px 0; font-weight: 500; }
    input, select { padding: 10px 12px; border: 1px solid rgba(0,0,0,.12); border-radius: 8px; font-size: 14px; background: #fff; outline: none; }
    input:focus, select:focus { border-color: #8e6cc6; box-shadow: 0 0 0 2px rgba(142,108,198,0.1); }
    .field-error { color: #c33; font-size: 12px; font-weight: 400; }
    .form-actions { display: flex; justify-content: flex-end; gap: 10px; margin-top: 16px; }
    .fam-crear { display: flex; gap: 8px; margin-bottom: 16px; }
    .fam-crear input { flex: 1; }
    .fam-list { display: grid; gap: 6px; max-height: 300px; overflow-y: auto; }
    .fam-item { display: flex; justify-content: space-between; align-items: center; padding: 8px 12px; border: 1px solid rgba(0,0,0,.08); border-radius: 8px; background: #fafafa; }
    @media (max-width: 1024px) {
      .trow { grid-template-columns: 1fr; }
      .thead { display: none; }
      .trow { display: block; padding: 16px; margin-bottom: 12px; background: #fff; border: 1px solid rgba(0,0,0,.08); border-radius: 8px; }
      .detail-inner { padding: 12px; }
      .vtrow { grid-template-columns: 1fr 1fr; }
      .vthead { display: none; }
    }
  `]
})
export class ProductosComponent implements OnInit {
  private api = inject(ProductosService);
  private fb = inject(FormBuilder);
  private notify = inject(NotifyService);
  readonly pagination = inject(PaginationService);

  productos = signal<Producto[]>([]);
  familias = signal<Familia[]>([]);
  variantesMap = new Map<number, { variante: Variante; inventario: Inventario }[]>();
  variantesCargando: Record<number, boolean> = {};

  searchControl = new FormControl('');
  filtrados = computed(() => {
    const q = this.searchControl.value?.toLowerCase() ?? '';
    if (!q) return this.productos();
    return this.productos().filter(p =>
      p.sku.toLowerCase().includes(q) || p.descripcion.toLowerCase().includes(q)
    );
  });
  paginatedProductos = computed(() => {
    const items = this.filtrados();
    const offset = this.pagination.getOffset();
    return items.slice(offset, offset + this.pagination.pageSize());
  });
  totalPages = computed(() => Math.ceil(this.filtrados().length / this.pagination.pageSize()));

  cargando = signal(false);
  error = signal<string | null>(null);

  // Producto form
  mostrarFormProducto = signal(false);
  guardandoProd = signal(false);
   prodForm = this.fb.group({
     sku: ['', Validators.required],
     descripcion: ['', Validators.required],
     precio: [0, [Validators.required, Validators.min(0.01)]],
     familiaId: ['']
   });

  // Variante form
  mostrarFormVariante = signal(false);
  productoParaVariante = signal<Producto | null>(null);
  guardandoVar = signal(false);
  varForm = this.fb.group({ talla: [''], color: [''], codigoBarras: [''], stockInicial: [0] });

  // Ajuste stock
  mostrarAjusteStock = signal(false);
  idVarianteAjuste = signal<number | null>(null);
  stockActual = signal(0);
  ajusteForm = this.fb.group({ nuevoStock: [0] });

  // Familias modal
  mostrarFamilias = signal(false);
  nuevaFamiliaNombre = '';

  // Expand
  productoExpandido = signal<number | null>(null);

  // Movimientos sub-tab
  movSubTab: 'variantes' | 'movimientos' = 'variantes';
  movimientos: MovimientoInv[] = [];
  movCargando = false;
  movFiltroTipo = '';
  movFiltroDesde = '';
  movFiltroHasta = '';

  ngOnInit() {
    this.cargarProductos();
    this.searchControl.valueChanges.pipe(debounceTime(300), distinctUntilChanged())
      .subscribe(() => this.pagination.reset());
  }

  // ===== DATA LOADING =====

  private cargarProductos() {
    this.cargando.set(true);
    this.error.set(null);
    forkJoin({
      productos: this.api.listarProductos(),
      familias: this.api.listarFamilias()
    }).subscribe({
      next: (res) => {
        this.productos.set(res.productos);
        this.familias.set(res.familias);
        this.pagination.setTotal(res.productos.length);
        this.cargando.set(false);
      },
      error: (err) => {
        this.error.set(err?.error?.message ?? 'Error al cargar datos');
        this.cargando.set(false);
      }
    });
  }

  recargar() {
    this.cargarProductos();
    this.notify.info('Datos actualizados');
  }

  private cargarVariantes(idProducto: number) {
    this.variantesCargando[idProducto] = true;
    this.api.listarVariantes(idProducto).subscribe({
      next: (variantes) => {
        this.variantesCargando[idProducto] = false;
         this.variantesMap.set(idProducto, variantes.map(v => ({
           variante: v,
           inventario: v.inventario ?? { existencias: 0 } as Inventario
         })));
      },
      error: () => {
        this.variantesCargando[idProducto] = false;
        this.notify.error('Error al cargar variantes');
      }
    });
  }

  toggleExpandir(prod: Producto) {
    if (this.productoExpandido() === prod.id) {
      this.productoExpandido.set(null);
    } else {
      this.productoExpandido.set(prod.id ?? null);
      this.movSubTab = 'variantes';
      this.movimientos = [];
      if (!this.variantesMap.has(prod.id!)) {
        this.cargarVariantes(prod.id!);
      }
    }
  }

  variantesPorProducto(idProducto: number): { variante: Variante; inventario: Inventario }[] {
    return this.variantesMap.get(idProducto) || [];
  }

  // ===== PRODUCTO CRUD =====

  abrirNuevoProducto() {
     this.prodForm.reset({ sku: '', descripcion: '', precio: 0, familiaId: '' });
    this.mostrarFormProducto.set(true);
  }

  cerrarFormProducto() {
    this.mostrarFormProducto.set(false);
    this.guardandoProd.set(false);
  }

  guardarProducto() {
    if (this.prodForm.invalid) return;
    this.guardandoProd.set(true);
    const val = this.prodForm.value;
     const producto: Producto = { sku: val.sku!, descripcion: val.descripcion!, precio: val.precio! };
    if (val.familiaId) producto.familia = { id: +val.familiaId } as Familia;

    this.api.crearProducto(producto).subscribe({
      next: () => {
        this.notify.success('Producto creado');
        this.cerrarFormProducto();
        this.cargarProductos();
      },
      error: (err) => {
        this.notify.error(err?.error?.message ?? 'Error creando producto');
        this.guardandoProd.set(false);
      }
    });
  }

  // ===== VARIANTE =====

  abrirNuevaVariante(prod: Producto) {
    this.productoParaVariante.set(prod);
    this.varForm.reset({ talla: '', color: '', codigoBarras: '', stockInicial: 0 });
    this.mostrarFormVariante.set(true);
  }

  cerrarFormVariante() {
    this.mostrarFormVariante.set(false);
    this.productoParaVariante.set(null);
    this.guardandoVar.set(false);
  }

  guardarVariante() {
    if (!this.productoParaVariante()?.id) return;
    this.guardandoVar.set(true);
    const val = this.varForm.value;
    const variante: Variante = { talla: val.talla || undefined, color: val.color || undefined, codigoBarras: val.codigoBarras || undefined };
    const stockInicial = val.stockInicial ?? 0;

    this.api.crearVariante(this.productoParaVariante()!.id!, variante, stockInicial).subscribe({
      next: () => {
        this.notify.success('Variante creada');
        this.cerrarFormVariante();
        this.cargarVariantes(this.productoExpandido()!);
      },
      error: (err) => {
        this.notify.error(err?.error?.message ?? 'Error creando variante');
        this.guardandoVar.set(false);
      }
    });
  }

  // ===== INVENTARIO =====

  ajustarStock(idVariante: number, delta: number) {
    this.api.ajustarStock(idVariante, delta).subscribe({
      next: (inv) => {
        const prodId = this.productoExpandido();
        if (prodId) {
          const items = this.variantesMap.get(prodId) || [];
          const idx = items.findIndex(i => i.variante.id === idVariante);
          if (idx >= 0) items[idx].inventario = inv;
          this.variantesMap.set(prodId, [...items]);
        }
        this.notify.success(`Stock ajustado (${delta > 0 ? '+' : ''}${delta})`);
      },
      error: (err) => this.notify.error(err?.error?.message ?? 'Error ajustando stock')
    });
  }

  abrirAjusteStock(idVariante: number, actual: number) {
    this.idVarianteAjuste.set(idVariante);
    this.stockActual.set(actual);
    this.ajusteForm.setValue({ nuevoStock: actual });
    this.mostrarAjusteStock.set(true);
  }

  cerrarAjusteStock() {
    this.mostrarAjusteStock.set(false);
    this.idVarianteAjuste.set(null);
  }

  confirmarAjusteStock() {
    const idVariante = this.idVarianteAjuste();
    if (!idVariante) return;
    const nuevo = this.ajusteForm.value.nuevoStock;
    if (nuevo === null || nuevo === undefined) return;
    const delta = nuevo - this.stockActual();
    this.api.ajustarStock(idVariante, delta).subscribe({
      next: (inv) => {
        const prodId = this.productoExpandido();
        if (prodId) {
          const items = this.variantesMap.get(prodId) || [];
          const idx = items.findIndex(i => i.variante.id === idVariante);
          if (idx >= 0) items[idx].inventario = inv;
          this.variantesMap.set(prodId, [...items]);
        }
        this.notify.success('Stock actualizado');
        this.cerrarAjusteStock();
      },
      error: (err) => this.notify.error(err?.error?.message ?? 'Error ajustando stock')
    });
  }

  // ===== FAMILIAS =====

  abrirFamilias() {
    this.nuevaFamiliaNombre = '';
    this.mostrarFamilias.set(true);
  }

  cerrarFamilias() {
    this.mostrarFamilias.set(false);
  }

  guardarFamilia() {
    const name = this.nuevaFamiliaNombre.trim();
    if (!name) return;
    this.api.crearFamilia({ nombre: name }).subscribe({
      next: () => {
        this.notify.success('Familia creada');
        this.nuevaFamiliaNombre = '';
        this.api.listarFamilias().subscribe(f => this.familias.set(f));
      },
      error: (err) => this.notify.error(err?.error?.message ?? 'Error creando familia')
    });
  }

  async eliminarFamilia(fam: Familia) {
    if (!fam.id) return;
    const ok = await this.notify.confirm(`¿Eliminar familia "${fam.nombre}"?`, { okText: 'Eliminar', cancelText: 'Cancelar', title: 'Eliminar Familia' });
    if (!ok) return;
    this.api.eliminarFamilia(fam.id).subscribe({
      next: () => {
        this.notify.success('Familia eliminada');
        this.api.listarFamilias().subscribe(f => this.familias.set(f));
      },
      error: (err) => this.notify.error(err?.error?.message ?? 'Error eliminando familia')
    });
  }

  onPageSizeChange(size: number) { this.pagination.setPageSize(size); }
  trackProductoId(_: number, p: Producto) { return p.id; }
  trackVarianteId(_: number, v: { variante: Variante }) { return v.variante.id; }
  trackMovId(_: number, m: MovimientoInv) { return m.id; }

  cambiarMovTab(idProducto: number) {
    this.movSubTab = 'movimientos';
    if (this.movimientos.length === 0) this.cargarMovimientos(idProducto);
  }

  cargarMovimientos(idProducto: number) {
    this.movCargando = true;
    this.api.getMovimientos(idProducto, this.movFiltroTipo || undefined, this.movFiltroDesde || undefined, this.movFiltroHasta || undefined).subscribe({
      next: r => { this.movimientos = r; this.movCargando = false; },
      error: () => { this.notify.error('Error al cargar movimientos'); this.movCargando = false; }
    });
  }
}
