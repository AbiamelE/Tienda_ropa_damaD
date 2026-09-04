import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ReportesService } from './reportes.service';
import { VentaPeriodo, ProductoVendido, ClienteFrecuente, ResumenFinanciero } from './reportes.model';
import { NotifyService } from '../shared/notify.service';

function hoy(): string {
  const d = new Date();
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
}

function inicioMes(): string {
  const d = new Date();
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-01';
}

@Component({
  selector: 'app-reportes',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="rep">
      <div class="rep-head">
        <h2>Reportes</h2>
      </div>

      <div class="tabs">
        <button class="tab" [class.active]="tab===1" (click)="tab=1;cargarVentas()">Ventas por período</button>
        <button class="tab" [class.active]="tab===2" (click)="tab=2;cargarProductos()">Productos más vendidos</button>
        <button class="tab" [class.active]="tab===3" (click)="tab=3;cargarClientes()">Clientes frecuentes</button>
        <button class="tab" [class.active]="tab===4" (click)="tab=4;cargarResumen()">Resumen Financiero</button>
      </div>

      <!-- TAB 1: Ventas por período -->
      <div class="tc" *ngIf="tab===1">
        <div class="filtros">
          <div class="btn-group">
            <button class="pf" [class.on]="periodo==='DIARIO'" (click)="periodo='DIARIO';cargarVentas()">Diario</button>
            <button class="pf" [class.on]="periodo==='SEMANAL'" (click)="periodo='SEMANAL';cargarVentas()">Semanal</button>
            <button class="pf" [class.on]="periodo==='MENSUAL'" (click)="periodo='MENSUAL';cargarVentas()">Mensual</button>
          </div>
          <div class="rango">
            <input type="date" [(ngModel)]="fechaInicio" (change)="cargarVentas()" />
            <span>a</span>
            <input type="date" [(ngModel)]="fechaFin" (change)="cargarVentas()" />
          </div>
        </div>

        <div class="loading" *ngIf="cv">Cargando...</div>

        <ng-container *ngIf="!cv">
          <div class="empty" *ngIf="ventas.length===0">Sin datos en el período seleccionado</div>

          <div class="barchart" *ngIf="ventas.length>0">
            <div class="bc-col" *ngFor="let v of ventas; trackBy: trackLabel">
              <div class="bc-bar" [style.height.%]="pct(v.total, maxVenta)" [title]="v.total|currency"></div>
              <span class="bc-val">{{ v.total | currency }}</span>
              <span class="bc-lbl">{{ v.label }}</span>
            </div>
          </div>

          <div class="tbl" *ngIf="ventas.length>0">
            <div class="tr th"><span>Período</span><span>Ventas</span><span>Total</span></div>
            <div class="tr" *ngFor="let v of ventas; trackBy: trackLabel">
              <span>{{ v.label }}</span><span>{{ v.cantidad }}</span><span>{{ v.total | currency }}</span>
            </div>
          </div>
        </ng-container>
      </div>

      <!-- TAB 2: Productos más vendidos -->
      <div class="tc" *ngIf="tab===2">
        <div class="loading" *ngIf="cp">Cargando...</div>
        <ng-container *ngIf="!cp">
          <div class="empty" *ngIf="productos.length===0">Sin ventas registradas</div>

          <div class="hchart" *ngIf="productos.length>0">
            <div class="hc-row" *ngFor="let p of productos; trackBy: trackId; let i=index">
              <span class="hc-rank">{{ i+1 }}</span>
              <div class="hc-bar-wrap">
                <div class="hc-bar" [style.width.%]="pct(p.cantidad, maxProdCant)">{{ p.cantidad }}</div>
              </div>
              <span class="hc-nom">{{ p.producto }}</span>
              <span class="hc-det" *ngIf="p.talla || p.color">{{ p.talla || '' }}{{ p.talla && p.color ? ' / ' : '' }}{{ p.color || '' }}</span>
              <span class="hc-tot">{{ p.total | currency }}</span>
            </div>
          </div>
        </ng-container>
      </div>

      <!-- TAB 3: Clientes frecuentes -->
      <div class="tc" *ngIf="tab===3">
        <div class="loading" *ngIf="cc">Cargando...</div>
        <ng-container *ngIf="!cc">
          <div class="empty" *ngIf="clientes.length===0">Sin ventas con cliente registrado</div>

          <div class="hchart" *ngIf="clientes.length>0">
            <div class="hc-row" *ngFor="let c of clientes; trackBy: trackClienteId; let i=index">
              <span class="hc-rank">{{ i+1 }}</span>
              <div class="hc-bar-wrap">
                <div class="hc-bar" [style.width.%]="pct(c.ventas, maxCliVentas)">{{ c.ventas }}</div>
              </div>
              <span class="hc-nom">{{ c.nombre }}</span>
              <span class="hc-tot">{{ c.total | currency }}</span>
            </div>
          </div>
        </ng-container>
      </div>

      <!-- TAB 4: Resumen Financiero -->
      <div class="tc" *ngIf="tab===4">
        <div class="loading" *ngIf="cr">Cargando...</div>
        <ng-container *ngIf="!cr && resumen">
          <div class="res-grid">
            <div class="res-card green">
              <span class="res-lbl">Ingresos por ventas</span>
              <span class="res-num">{{ resumen.totalVentas | currency }}</span>
            </div>
            <div class="res-card purple">
              <span class="res-lbl">Abonos recibidos</span>
              <span class="res-num">{{ resumen.totalAbonos | currency }}</span>
            </div>
            <div class="res-card orange">
              <span class="res-lbl">Saldo pendiente (apartados)</span>
              <span class="res-num">{{ resumen.saldoPendiente | currency }}</span>
            </div>
          </div>

          <div class="stacked-wrap" *ngIf="totalGeneral>0">
            <div class="stacked">
              <div class="seg green" [style.width.%]="pct(resumen.totalVentas, totalGeneral)" title="Ventas"></div>
              <div class="seg purple" [style.width.%]="pct(resumen.totalAbonos, totalGeneral)" title="Abonos"></div>
              <div class="seg orange" [style.width.%]="pct(resumen.saldoPendiente, totalGeneral)" title="Pendiente"></div>
            </div>
            <div class="seg-legend">
              <span><span class="dot gr"></span> Ventas {{ resumen.totalVentas | currency }}</span>
              <span><span class="dot pu"></span> Abonos {{ resumen.totalAbonos | currency }}</span>
              <span><span class="dot or"></span> Pendiente {{ resumen.saldoPendiente | currency }}</span>
            </div>
          </div>
        </ng-container>
      </div>
    </div>
  `,
  styles: [`
    .rep{max-width:1200px;margin:0 auto}
    .rep-head{margin-bottom:20px}
    .rep-head h2{margin:0;font-size:28px;color:#1d1d1d}

    .tabs{display:flex;gap:4px;margin-bottom:20px;background:#fff;border-radius:10px;padding:4px;border:1px solid rgba(0,0,0,.06);flex-wrap:wrap}
    .tab{padding:10px 18px;border:none;background:transparent;border-radius:8px;cursor:pointer;font-weight:500;color:#666;font-size:14px;transition:all .2s}
    .tab:hover{color:#8e6cc6;background:rgba(142,108,198,.06)}
    .tab.active{background:#8e6cc6;color:#fff}
    .tab.active:hover{background:#7b59b6}

    .tc{background:#fff;border-radius:10px;border:1px solid rgba(0,0,0,.06);padding:20px;margin-bottom:20px}

    .filtros{display:flex;align-items:center;gap:16px;margin-bottom:20px;flex-wrap:wrap}
    .btn-group{display:flex;gap:2px;background:#f0f0f0;border-radius:8px;padding:2px}
    .pf{padding:8px 14px;border:none;background:transparent;border-radius:6px;cursor:pointer;font-weight:500;color:#666;font-size:13px;transition:all .2s}
    .pf.on{background:#fff;color:#8e6cc6;box-shadow:0 1px 4px rgba(0,0,0,.08)}
    .rango{display:flex;align-items:center;gap:8px}
    .rango input[type=date]{padding:8px 10px;border:1px solid rgba(0,0,0,.12);border-radius:6px;font-size:13px}
    .rango span{color:#999;font-size:13px}

    .loading{padding:20px;text-align:center;color:#999}
    .empty{padding:32px;text-align:center;color:#999;font-size:15px}

    .barchart{display:flex;align-items:flex-end;gap:6px;height:200px;padding:0 4px 40px;margin-bottom:24px;overflow-x:auto}
    .bc-col{display:flex;flex-direction:column;align-items:center;flex:1;min-width:50px;height:100%;justify-content:flex-end}
    .bc-bar{width:100%;max-width:48px;background:linear-gradient(180deg,#a78bdb,#8e6cc6);border-radius:4px 4px 0 0;min-height:4px;transition:height .4s ease;margin:0 auto}
    .bc-val{font-size:11px;color:#666;margin-top:4px;white-space:nowrap}
    .bc-lbl{font-size:11px;color:#999;margin-top:2px;white-space:nowrap;transform:rotate(-30deg);transform-origin:left}

    .tbl{display:flex;flex-direction:column;border-top:1px solid rgba(0,0,0,.06)}
    .tr{display:grid;grid-template-columns:1fr 80px 120px;gap:12px;padding:10px 0;border-bottom:1px solid rgba(0,0,0,.04);font-size:14px}
    .th{font-weight:600;color:#666;font-size:12px;text-transform:uppercase;border-bottom:2px solid rgba(0,0,0,.06)}

    .hchart{display:flex;flex-direction:column;gap:8px}
    .hc-row{display:grid;grid-template-columns:28px 1fr 200px 120px 120px;gap:8px;align-items:center;padding:6px 0;border-bottom:1px solid rgba(0,0,0,.04);font-size:14px}
    .hc-rank{font-weight:700;color:#8e6cc6;text-align:center}
    .hc-bar-wrap{background:#f0f0f0;border-radius:6px;height:22px;overflow:hidden}
    .hc-bar{height:100%;background:linear-gradient(90deg,#a78bdb,#8e6cc6);border-radius:6px;font-size:11px;color:#fff;display:flex;align-items:center;padding:0 6px;white-space:nowrap;min-width:20px;transition:width .5s ease}
    .hc-nom{font-weight:500;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
    .hc-det{font-size:12px;color:#999}
    .hc-tot{text-align:right;font-weight:500}

    .res-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:16px;margin-bottom:24px}
    .res-card{border-radius:12px;padding:20px;display:flex;flex-direction:column}
    .res-card.green{background:#e8f5e9;border:1px solid #c8e6c9}
    .res-card.purple{background:#f3e5f5;border:1px solid #e1bee7}
    .res-card.orange{background:#fff3e0;border:1px solid #ffe0b2}
    .res-lbl{font-size:13px;color:#666;margin-bottom:6px}
    .res-num{font-size:28px;font-weight:700;color:#1d1d1d}

    .stacked-wrap{margin-top:12px}
    .stacked{display:flex;height:32px;border-radius:8px;overflow:hidden}
    .seg{transition:width .5s ease}
    .seg.green{background:#4CAF50}
    .seg.purple{background:#8e6cc6}
    .seg.orange{background:#FF9800}
    .seg-legend{display:flex;gap:20px;margin-top:10px;font-size:13px;flex-wrap:wrap}
    .seg-legend span{display:flex;align-items:center;gap:6px}
    .dot{width:10px;height:10px;border-radius:50%;display:inline-block}
    .dot.gr{background:#4CAF50}
    .dot.pu{background:#8e6cc6}
    .dot.or{background:#FF9800}

    @media(max-width:768px){
      .hc-row{grid-template-columns:24px 1fr 100px}
      .hc-det,.hc-tot{display:none}
      .tr{grid-template-columns:1fr 60px 80px;font-size:13px}
    }
  `]
})
export class ReportesComponent implements OnInit {
  private api = inject(ReportesService);
  private notify = inject(NotifyService);

  tab = 1;

  // Tab 1
  periodo = 'MENSUAL';
  fechaInicio = inicioMes();
  fechaFin = hoy();
  ventas: VentaPeriodo[] = [];
  cv = false;

  // Tab 2
  productos: ProductoVendido[] = [];
  cp = false;

  // Tab 3
  clientes: ClienteFrecuente[] = [];
  cc = false;

  // Tab 4
  resumen: ResumenFinanciero | null = null;
  cr = false;

  ngOnInit() { this.cargarVentas(); }

  get maxVenta() { return Math.max(...this.ventas.map(v => v.total), 1); }
  get maxProdCant() { return Math.max(...this.productos.map(p => p.cantidad), 1); }
  get maxCliVentas() { return Math.max(...this.clientes.map(c => c.ventas), 1); }
  get totalGeneral() { return this.resumen ? this.resumen.totalVentas + this.resumen.totalAbonos + this.resumen.saldoPendiente : 1; }

  pct(val: number, max: number) { return (val / max) * 100; }

  trackLabel(_: number, v: VentaPeriodo) { return v.label; }
  trackId(_: number, p: ProductoVendido) { return p.varianteId; }
  trackClienteId(_: number, c: ClienteFrecuente) { return c.clienteId; }

  cargarVentas() {
    this.cv = true;
    this.api.ventasPorPeriodo(this.fechaInicio, this.fechaFin, this.periodo).subscribe({
      next: r => { this.ventas = r; this.cv = false; },
      error: () => { this.notify.error('Error al cargar ventas por período'); this.cv = false; }
    });
  }

  cargarProductos() {
    if (this.productos.length > 0) return;
    this.cp = true;
    this.api.productosMasVendidos(10).subscribe({
      next: r => { this.productos = r; this.cp = false; },
      error: () => { this.notify.error('Error al cargar productos'); this.cp = false; }
    });
  }

  cargarClientes() {
    if (this.clientes.length > 0) return;
    this.cc = true;
    this.api.clientesFrecuentes(10).subscribe({
      next: r => { this.clientes = r; this.cc = false; },
      error: () => { this.notify.error('Error al cargar clientes'); this.cc = false; }
    });
  }

  cargarResumen() {
    if (this.resumen) return;
    this.cr = true;
    this.api.resumenFinanciero(this.fechaInicio, this.fechaFin).subscribe({
      next: r => { this.resumen = r; this.cr = false; },
      error: () => { this.notify.error('Error al cargar resumen'); this.cr = false; }
    });
  }
}
