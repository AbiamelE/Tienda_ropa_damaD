import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';
import { forkJoin } from 'rxjs';
import { FormControl } from '@angular/forms';
import { ApartadosService } from './apartados.service';
import { ClientesService } from '../clientes/clientes.service';
import { Cliente } from '../clientes/clientes.model';
import { Apartado, Abono } from './apartados.model';
import { NotifyService } from '../shared/notify.service';
import { PaginationService } from '../shared/pagination.service';
import { PaginationComponent } from '../shared/pagination.component';

@Component({
  selector: 'app-apartados',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, PaginationComponent],
  template: `
    <div class="head">
      <h2>Gestión de Apartados</h2>
      <div class="actions">
        <button class="btn" (click)="abrirNuevo()">+ Nuevo Apartado</button>
        <button class="btn ghost" (click)="recargar()">Actualizar</button>
      </div>
    </div>

    <div class="search-section">
      <input type="text" class="si" placeholder="Buscar por cliente..."
        [formControl]="searchControl" />
      <span class="info" *ngIf="filtrados().length !== apartados().length">
        {{ filtrados().length }} de {{ apartados().length }}
      </span>
    </div>

    <div *ngIf="cargando" class="loading">Cargando...</div>

    <div class="tc" *ngIf="!cargando && filtrados().length > 0">
      <div class="tbl">
        <div class="tr th">
          <span class="ci">ID</span>
          <span class="cc">Cliente</span>
          <span class="ct">Total</span>
          <span class="cs">Saldo</span>
          <span class="ce">Estatus</span>
          <span class="cv">Vence</span>
          <span class="ca">Abonos</span>
          <span class="cac"></span>
        </div>
        <ng-container *ngFor="let a of paginados(); trackBy: trackId">
          <div class="tr" [class.exp]="expandido===a.id" (click)="toggleExpandir(a)">
            <span class="ci">{{ a.id }}</span>
            <span class="cc">{{ a.cliente?.nombre || 'Mostrador' }}</span>
            <span class="ct">{{ a.total | currency }}</span>
            <span class="cs">{{ (saldos().get(a.id!) ?? 0) | currency }}</span>
            <span class="ce">
              <span class="badge" [class.activo]="a.estatus==='ACTIVO'"
                [class.pagado]="a.estatus==='PAGADO'"
                [class.cancelado]="a.estatus==='CANCELADO'">
                {{ a.estatus }}
              </span>
            </span>
            <span class="cv">{{ a.fechaLimite || '-' }}</span>
            <span class="ca">{{ a.abonos?.length ?? 0 }}</span>
            <span class="cac">
              <button class="btn-xs" (click)="abrirAbono(a); $event.stopPropagation()" *ngIf="a.estatus==='ACTIVO'">Abonar</button>
              <button class="btn-xs danger" (click)="cancelarAp(a); $event.stopPropagation()" *ngIf="a.estatus==='ACTIVO'">Cancelar</button>
            </span>
          </div>
          <div class="dr" *ngIf="expandido===a.id">
            <div class="di">
              <div *ngIf="cargandoAbonos" class="loading-sm">Cargando...</div>
              <div *ngIf="!cargandoAbonos && (!a.abonos || a.abonos.length===0)" class="no-ab">Sin abonos registrados</div>
              <div class="abtbl" *ngIf="!cargandoAbonos && a.abonos && a.abonos.length>0">
                <div class="atr ah"><span>Fecha</span><span>Monto</span></div>
                <div class="atr" *ngFor="let ab of a.abonos">
                  <span>{{ ab.fecha }}</span>
                  <span>{{ ab.monto | currency }}</span>
                </div>
              </div>
              <div class="dr-acc" *ngIf="a.estatus==='ACTIVO'">
                <strong>Saldo pendiente: {{ (saldos().get(a.id!) ?? 0) | currency }}</strong>
                <button class="btn" (click)="abrirAbono(a)">+ Abonar</button>
              </div>
            </div>
          </div>
        </ng-container>
      </div>
      <app-pagination
        [currentPage]="pagination.currentPage()" [totalPages]="totalPages()"
        [totalItems]="filtrados().length" [pageSize]="pagination.pageSize()"
        (previousPage$)="pagination.previousPage()" (nextPage$)="pagination.nextPage()"
        (goToPage$)="pagination.goToPage($event)" (pageSizeChange$)="onPageSizeChange($event)">
      </app-pagination>
    </div>

    <div *ngIf="!cargando && filtrados().length===0" class="no-r">
      {{ apartados().length===0 ? 'No hay apartados' : 'Sin resultados' }}
    </div>

    <div class="modal" *ngIf="mostrarNuevo" (click)="cerrarNuevo()">
      <div class="card" (click)="$event.stopPropagation()">
        <h3>Nuevo Apartado</h3>
        <div class="field">
          <label>Cliente (opcional)</label>
          <input type="text" placeholder="Buscar..." [(ngModel)]="cliBusqueda" (input)="filtrarClientes()" />
          <div class="drop" *ngIf="cliFiltrados.length>0 && !nuevoCliente">
            <div class="di" *ngFor="let c of cliFiltrados" (click)="selClienteNuevo(c)">
              {{ c.nombre }} <small>{{ c.telefono }}</small>
            </div>
          </div>
          <div class="tag" *ngIf="nuevoCliente as c">
            {{ c.nombre }}
            <button class="btn-xs" (click)="nuevoCliente=null">x</button>
          </div>
        </div>
        <div class="field">
          <label>Total *</label>
          <input type="number" [(ngModel)]="nuevoTotal" min="1" step="0.01" />
        </div>
        <div class="fa">
          <button class="btn ghost" (click)="cerrarNuevo()">Cancelar</button>
          <button class="btn" (click)="guardarNuevo()" [disabled]="!nuevoTotal">Crear</button>
        </div>
      </div>
    </div>

    <div class="modal" *ngIf="mostrarAbono" (click)="cerrarAbono()">
      <div class="card payment-card" (click)="$event.stopPropagation()">
        <div class="payment-heading">
          <span class="payment-icon">$</span>
          <div>
            <h3>Registrar abono</h3>
            <p>Selecciona el método y registra el pago</p>
          </div>
        </div>
        <div class="balance" *ngIf="apAbono as a">
          <span>Apartado #{{ a.id }}</span>
          <strong>{{ (saldos().get(a.id!) ?? 0) | currency }}</strong>
          <small>Saldo pendiente</small>
        </div>
        <div class="field payment-method-field">
          <label>Método de pago <span>*</span></label>
          <div class="payment-options">
            <label class="payment-option" [class.selected]="abonoMetodoPago === 'EFECTIVO'">
              <input type="radio" name="metodoPago" value="EFECTIVO" [(ngModel)]="abonoMetodoPago" />
              <span class="option-mark">$</span>
              <span>Efectivo</span>
            </label>
            <label class="payment-option" [class.selected]="abonoMetodoPago === 'TARJETA'">
              <input type="radio" name="metodoPago" value="TARJETA" [(ngModel)]="abonoMetodoPago" />
              <span class="option-mark">▣</span>
              <span>Tarjeta</span>
            </label>
          </div>
        </div>
        <div class="field amount-field">
          <label for="abono-monto">Monto <span>*</span></label>
          <div class="money-input" [class.disabled]="!abonoMetodoPago">
            <span>$</span>
            <input id="abono-monto" type="number" [(ngModel)]="abonoMonto"
              min="0.01" step="0.01" [disabled]="!abonoMetodoPago"
              placeholder="0.00" />
          </div>
          <small *ngIf="!abonoMetodoPago" class="hint">Selecciona un método para habilitar el monto</small>
        </div>
        <div class="fa">
          <button class="btn ghost" (click)="cerrarAbono()">Cancelar</button>
          <button class="btn" (click)="guardarAbono()"
            [disabled]="!abonoMetodoPago || !abonoMonto || abonoMonto<=0">Confirmar abono</button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .head{display:flex;justify-content:space-between;align-items:center;margin-bottom:24px;flex-wrap:wrap;gap:16px}
    h2{margin:0;font-size:28px;color:#1d1d1d}
    .actions{display:flex;gap:10px}
    .btn{padding:10px 16px;background:#8e6cc6;color:#fff;border:none;border-radius:8px;cursor:pointer;font-weight:500}
    .btn:hover{background:#7b59b6}
    .btn.ghost{background:transparent;color:#8e6cc6;border:1px solid rgba(0,0,0,.12)}
    .btn:disabled{opacity:.5;cursor:not-allowed}
    .btn-xs{padding:3px 8px;border:1px solid rgba(0,0,0,.12);background:#fff;border-radius:4px;cursor:pointer;font-size:11px}
    .btn-xs.danger{color:#c33}
    .search-section{display:flex;align-items:center;gap:12px;margin-bottom:20px}
    .si{flex:1;max-width:400px;padding:10px 14px;border:1px solid rgba(0,0,0,.12);border-radius:8px;font-size:14px}
    .si:focus{outline:none;border-color:#8e6cc6}
    .info{font-size:12px;color:#999}
    .loading{padding:16px;text-align:center;color:#666;background:#f0f0f0;border-radius:8px;margin-bottom:20px}
    .tc{background:#fff;border-radius:8px;border:1px solid rgba(0,0,0,.08);overflow:hidden;margin-bottom:20px}
    .tbl{display:flex;flex-direction:column}
    .tr{display:grid;grid-template-columns:50px 150px 100px 100px 90px 100px 60px 1fr;gap:12px;padding:12px;border-bottom:1px solid rgba(0,0,0,.08);align-items:center;cursor:pointer}
    .tr:last-child{border-bottom:none}
    .tr:hover{background:rgba(0,0,0,.02)}
    .tr.exp{background:rgba(142,108,198,.05);border-bottom:none}
    .th{background:#f9f9f9;font-weight:600;color:#666;font-size:13px;text-transform:uppercase;cursor:default}
    .badge{padding:4px 10px;border-radius:12px;font-size:12px;font-weight:500;background:#eee;color:#666}
    .badge.activo{background:#efe;color:#2a2}
    .badge.pagado{background:#e6f3ff;color:#269}
    .badge.cancelado{background:#fee;color:#c33}
    .dr{border-bottom:1px solid rgba(0,0,0,.08);background:#fafafe}
    .di{padding:12px 12px 12px 74px}
    .loading-sm{padding:8px;color:#999;font-size:13px}
    .no-ab{color:#999;font-size:13px;padding:8px 0}
    .abtbl{display:flex;flex-direction:column}
    .atr{display:grid;grid-template-columns:1fr 100px;gap:12px;padding:6px 12px;font-size:13px;border-bottom:1px solid rgba(0,0,0,.04)}
    .ah{font-weight:600;color:#666;font-size:12px;text-transform:uppercase;background:rgba(0,0,0,.02);border-radius:4px}
    .dr-acc{display:flex;justify-content:space-between;align-items:center;margin-top:12px;padding-top:12px;border-top:1px solid rgba(0,0,0,.08)}
    .no-r{padding:48px 20px;text-align:center;color:#999;background:#f9f9f9;border-radius:8px}
    .modal{position:fixed;inset:0;background:rgba(0,0,0,.35);display:grid;place-items:center;z-index:500}
     .card{width:min(480px,92vw);background:#fff;border-radius:14px;padding:20px;border:1px solid rgba(0,0,0,.08);box-shadow:0 18px 40px rgba(0,0,0,.25)}
     .payment-card{width:min(430px,92vw);padding:28px}
     h3{margin:0 0 4px;font-size:21px}
    .field{margin:12px 0;position:relative}
     label{display:block;font-weight:500;margin-bottom:4px}
     label span{color:#8e6cc6}
    input{padding:10px 12px;border:1px solid rgba(0,0,0,.12);border-radius:8px;font-size:14px;width:100%;box-sizing:border-box}
     input:focus{outline:none;border-color:#8e6cc6}
     .payment-heading{display:flex;align-items:center;gap:12px;margin-bottom:20px}
     .payment-heading p{margin:0;color:#8b8792;font-size:13px}
     .payment-icon{display:grid;place-items:center;width:42px;height:42px;border-radius:12px;background:#f0eafb;color:#8e6cc6;font-size:24px;font-weight:700}
     .balance{display:grid;grid-template-columns:1fr auto;gap:2px 12px;padding:14px 16px;margin-bottom:20px;background:#faf8ff;border:1px solid #e7def8;border-radius:12px}
     .balance strong{color:#6f43a7;font-size:18px}
     .balance small{grid-column:2;color:#8b8792;text-align:right}
     .payment-method-field{margin-top:0}
     .payment-options{display:grid;grid-template-columns:1fr 1fr;gap:10px}
     .payment-option{display:flex;align-items:center;gap:8px;padding:11px 12px;margin:0;border:1px solid #dedbe5;border-radius:10px;color:#39333f;cursor:pointer;transition:.2s}
     .payment-option:hover{border-color:#b99be1;background:#fcfaff}
     .payment-option.selected{border-color:#8e6cc6;background:#f5effd;box-shadow:0 0 0 2px rgba(142,108,198,.12)}
     .payment-option input{width:auto;margin:0;accent-color:#8e6cc6}
     .option-mark{display:grid;place-items:center;width:24px;height:24px;border-radius:7px;background:#eee6fa;color:#8e6cc6;font-weight:700}
     .amount-field{margin-top:18px}
     .money-input{display:flex;align-items:center;border:1px solid #dedbe5;border-radius:10px;overflow:hidden;background:#fff;transition:.2s}
     .money-input:focus-within{border-color:#8e6cc6;box-shadow:0 0 0 3px rgba(142,108,198,.12)}
     .money-input>span{padding-left:13px;color:#8e6cc6;font-size:18px;font-weight:600}
     .money-input input{border:0;border-radius:0;padding-left:8px}
     .money-input input:focus{box-shadow:none}
     .money-input.disabled{background:#f4f3f5;opacity:.7}
     .hint{display:block;margin-top:6px;color:#918b99;font-size:12px}
    .drop{position:absolute;top:100%;left:0;right:0;background:#fff;border:1px solid rgba(0,0,0,.12);border-radius:8px;max-height:160px;overflow-y:auto;z-index:10;box-shadow:0 8px 24px rgba(0,0,0,.12)}
    .di{padding:8px 12px;cursor:pointer;font-size:14px;border-bottom:1px solid rgba(0,0,0,.04)}
    .di:hover{background:rgba(142,108,198,.06)}
    .tag{display:inline-flex;align-items:center;gap:6px;padding:6px 12px;background:rgba(142,108,198,.1);border-radius:8px;font-size:14px;font-weight:500}
    .fa{display:flex;justify-content:flex-end;gap:10px;margin-top:16px}
    @media(max-width:1024px){
      .tr{grid-template-columns:1fr}.th{display:none}
      .tr{display:block;padding:16px;margin-bottom:12px;background:#fff;border:1px solid rgba(0,0,0,.08);border-radius:8px}
      .di{padding:12px}
    }
  `]
})
export class ApartadosComponent implements OnInit {
  private api = inject(ApartadosService);
  private clientesSvc = inject(ClientesService);
  private notify = inject(NotifyService);
  readonly pagination = inject(PaginationService);

  apartados = signal<Apartado[]>([]);
  clientes: Cliente[] = [];
  expandido: number | null = null;
  cargando = false;
  cargandoAbonos = false;

  saldos = computed(() => {
    const m = new Map<number, number>();
    for (const a of this.apartados()) {
      if (a.id) {
        const total = a.total ?? 0;
        const pagado = (a.abonos ?? []).reduce((s, ab) => s + (ab.monto ?? 0), 0);
        m.set(a.id, total - pagado);
      }
    }
    return m;
  });

  searchControl = new FormControl('');
  filtrados = computed(() => {
    const q = this.searchControl.value?.toLowerCase() ?? '';
    if (!q) return this.apartados();
    return this.apartados().filter(a =>
      a.cliente?.nombre?.toLowerCase().includes(q) ?? false
    );
  });
  paginados = computed(() => {
    const items = this.filtrados();
    const offset = this.pagination.getOffset();
    return items.slice(offset, offset + this.pagination.pageSize());
  });
  totalPages = computed(() => Math.ceil(this.filtrados().length / this.pagination.pageSize()));

  // Nuevo
  mostrarNuevo = false;
  cliBusqueda = '';
  nuevoCliente: Cliente | null = null;
  nuevoTotal = 0;
  get cliFiltrados() {
    if (!this.cliBusqueda || this.nuevoCliente) return [];
    return this.clientes.filter(c => c.nombre.toLowerCase().includes(this.cliBusqueda.toLowerCase())).slice(0, 8);
  }

  // Abono
  mostrarAbono = false;
  apAbono: Apartado | null = null;
  abonoMonto = 0;
  abonoMetodoPago: 'EFECTIVO' | 'TARJETA' | '' = '';

  ngOnInit() {
    this.cargarDatos();
    this.searchControl.valueChanges
      .pipe(debounceTime(300), distinctUntilChanged())
      .subscribe(() => this.pagination.reset());
  }

  private cargarDatos() {
    this.cargando = true;
    forkJoin({
      apartados: this.api.listar(),
      clientes: this.clientesSvc.listar()
    }).subscribe({
      next: (res) => {
        this.apartados.set(res.apartados);
        this.clientes = res.clientes;
        this.pagination.setTotal(res.apartados.length);
        this.cargando = false;
      },
      error: () => {
        this.notify.error('Error al cargar datos');
        this.cargando = false;
      }
    });
  }

  recargar() { this.cargarDatos(); this.notify.info('Actualizado'); }

  toggleExpandir(a: Apartado) {
    if (this.expandido === a.id) {
      this.expandido = null;
    } else {
      this.expandido = a.id!;
    }
  }

  // Nuevo apartado
  abrirNuevo() {
    this.mostrarNuevo = true;
    this.cliBusqueda = '';
    this.nuevoCliente = null;
    this.nuevoTotal = 0;
  }
  cerrarNuevo() { this.mostrarNuevo = false; }
  filtrarClientes() { /* triggers getter */ }
  selClienteNuevo(c: Cliente) { this.nuevoCliente = c; this.cliBusqueda = ''; }

  guardarNuevo() {
    if (!this.nuevoTotal || this.nuevoTotal <= 0) return;
    this.api.crear(this.nuevoCliente?.id ?? null, this.nuevoTotal).subscribe({
      next: () => {
        this.notify.success('Apartado creado');
        this.cerrarNuevo();
        this.cargarDatos();
      },
      error: (err) => this.notify.error(err?.error?.message ?? 'Error creando apartado')
    });
  }

  // Abono
  abrirAbono(a: Apartado) {
    this.apAbono = a;
    this.abonoMonto = 0;
    this.abonoMetodoPago = '';
    this.mostrarAbono = true;
  }
  cerrarAbono() { this.mostrarAbono = false; this.apAbono = null; }

  guardarAbono() {
    if (!this.apAbono?.id || !this.abonoMetodoPago || !this.abonoMonto || this.abonoMonto <= 0) return;
    this.api.abonar(this.apAbono.id, this.abonoMonto, this.abonoMetodoPago).subscribe({
      next: () => {
        this.notify.success('Abono registrado');
        this.cerrarAbono();
        this.cargarDatos();
      },
      error: (err) => this.notify.error(err?.error?.message ?? 'Error registrando abono')
    });
  }

  // Cancelar
  async cancelarAp(a: Apartado) {
    if (!a.id) return;
    const ok = await this.notify.confirm(
      'Cancelar apartado #' + a.id + ' de ' + (a.cliente?.nombre || 'Mostrador') + '?',
      { okText: 'Cancelar', cancelText: 'No', title: 'Cancelar Apartado' }
    );
    if (!ok) return;
    this.api.cancelar(a.id).subscribe({
      next: () => {
        this.notify.success('Apartado cancelado');
        this.cargarDatos();
      },
      error: (err) => this.notify.error(err?.error?.message ?? 'Error cancelando')
    });
  }

  onPageSizeChange(s: number) { this.pagination.setPageSize(s); }
  trackId(_: number, a: Apartado) { return a.id; }
}
