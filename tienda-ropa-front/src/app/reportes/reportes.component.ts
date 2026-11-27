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
        <div>
          <span class="eyebrow">ANÁLISIS DEL NEGOCIO</span>
          <h2>Reportes</h2>
          <p>Consulta el rendimiento de ventas, productos y clientes.</p>
        </div>
      </div>

      <div class="tabs">
         <button class="tab" [class.active]="tab===1" (click)="tab=1;cargarVentas()"><span>01</span> Ventas por período</button>
         <button class="tab" [class.active]="tab===2" (click)="tab=2;cargarProductos()"><span>02</span> Productos más vendidos</button>
         <button class="tab" [class.active]="tab===3" (click)="tab=3;cargarClientes()"><span>03</span> Clientes frecuentes</button>
         <button class="tab" [class.active]="tab===4" (click)="tab=4;cargarResumen()"><span>04</span> Resumen financiero</button>
      </div>

      <!-- TAB 1: Ventas por período -->
       <div class="tc" *ngIf="tab===1">
         <div class="panel-head"><div><h3>Ventas por período</h3><p>Compara los ingresos generados en el rango seleccionado.</p></div></div>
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

           <div class="kpis" *ngIf="ventas.length>0">
             <div class="kpi"><span class="kpi-label">Ingresos generales</span><strong>{{ totalIngresosPeriodo | currency }}</strong><small>Ventas + abonos</small></div>
             <div class="kpi"><span class="kpi-label">Ventas registradas</span><strong>{{ totalVentasPeriodo | currency }}</strong><small>{{ cantidadVentasPeriodo }} operaciones</small></div>
             <div class="kpi accent"><span class="kpi-label">Promedio por venta</span><strong>{{ promedioVenta | currency }}</strong><small>Ticket promedio</small></div>
           </div>

           <div class="chart-legend" *ngIf="ventas.length>0">
             <span><i class="legend-dot sales"></i>Ventas</span>
             <span><i class="legend-dot deposits"></i>Abonos</span>
           </div>

           <div class="chart-shell" *ngIf="ventas.length>0">
             <div class="chart-scale" aria-hidden="true">
               <span>{{ maxGrafica | currency }}</span>
               <span>{{ maxGrafica / 2 | currency }}</span>
               <span>$0</span>
             </div>
             <div class="barchart">
               <div class="bc-col" *ngFor="let v of ventas; trackBy: trackLabel">
                 <div class="bc-bars">
                   <div class="bc-bar sales" [style.height.%]="pct(v.total, maxGrafica)" [title]="'Ventas: ' + (v.total|currency)"></div>
                   <div class="bc-bar deposits" [style.height.%]="pct(v.abonos, maxGrafica)" [title]="'Abonos: ' + (v.abonos|currency)"></div>
                 </div>
                 <div class="bc-values"><span>{{ v.total | currency }}</span><span>{{ v.abonos | currency }}</span></div>
                 <span class="bc-lbl">{{ v.label }}</span>
               </div>
             </div>
           </div>

          <div class="tbl" *ngIf="ventas.length>0">
             <div class="tr th"><span>Período</span><span>Ventas</span><span>Abonos</span><span>Ingresos</span></div>
             <div class="tr" *ngFor="let v of ventas; trackBy: trackLabel">
               <span>{{ v.label }}</span><span>{{ v.total | currency }}</span><span>{{ v.abonos | currency }}</span><strong>{{ v.ingresos | currency }}</strong>
            </div>
          </div>
        </ng-container>
      </div>

      <!-- TAB 2: Productos más vendidos -->
       <div class="tc" *ngIf="tab===2">
         <div class="panel-head"><div><h3>Productos más vendidos</h3><p>Los artículos con mayor movimiento en el inventario.</p></div><span class="panel-note">TOP 10</span></div>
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
         <div class="panel-head"><div><h3>Clientes frecuentes</h3><p>Clientes ordenados por número de compras.</p></div><span class="panel-note">TOP 10</span></div>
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
         <div class="panel-head"><div><h3>Resumen financiero</h3><p>Vista general de ingresos y saldos pendientes.</p></div></div>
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
     .rep{max-width:1200px;margin:0 auto;padding-bottom:30px}
     .rep-head{margin-bottom:22px}
     .eyebrow{display:block;color:#8e6cc6;font-size:11px;letter-spacing:.16em;font-weight:700;margin-bottom:7px}
     .rep-head h2{margin:0;font-size:32px;color:#1d1d1d;letter-spacing:-.02em}
     .rep-head p,.panel-head p{margin:5px 0 0;color:#8d8794;font-size:14px}

     .tabs{display:flex;gap:5px;margin-bottom:20px;background:rgba(255,255,255,.88);border-radius:14px;padding:5px;border:1px solid rgba(142,108,198,.12);box-shadow:0 8px 24px rgba(60,35,90,.05);flex-wrap:wrap}
     .tab{padding:11px 16px;border:none;background:transparent;border-radius:10px;cursor:pointer;font-weight:600;color:#716b78;font-size:13px;transition:all .2s}
     .tab span{color:#b6afc0;font-size:10px;margin-right:5px;letter-spacing:.08em}
    .tab:hover{color:#8e6cc6;background:rgba(142,108,198,.06)}
     .tab.active{background:#8e6cc6;color:#fff;box-shadow:0 5px 12px rgba(142,108,198,.24)}
     .tab.active span{color:#e8ddf8}
    .tab.active:hover{background:#7b59b6}

     .tc{background:rgba(255,255,255,.94);border-radius:16px;border:1px solid rgba(0,0,0,.07);padding:24px;box-shadow:0 10px 28px rgba(55,35,70,.05);margin-bottom:20px}
     .panel-head{display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:20px}
     .panel-head h3{margin:0;color:#29242e;font-size:19px}
     .panel-note{padding:6px 10px;border-radius:20px;background:#f2ebfb;color:#8e6cc6;font-size:10px;font-weight:700;letter-spacing:.1em}

     .filtros{display:flex;align-items:center;justify-content:space-between;gap:16px;margin-bottom:22px;padding:12px;background:#faf9fc;border:1px solid #eeeaf3;border-radius:12px;flex-wrap:wrap}
    .btn-group{display:flex;gap:2px;background:#f0f0f0;border-radius:8px;padding:2px}
    .pf{padding:8px 14px;border:none;background:transparent;border-radius:6px;cursor:pointer;font-weight:500;color:#666;font-size:13px;transition:all .2s}
    .pf.on{background:#fff;color:#8e6cc6;box-shadow:0 1px 4px rgba(0,0,0,.08)}
    .rango{display:flex;align-items:center;gap:8px}
    .rango input[type=date]{padding:8px 10px;border:1px solid rgba(0,0,0,.12);border-radius:6px;font-size:13px}
    .rango span{color:#999;font-size:13px}

    .loading{padding:20px;text-align:center;color:#999}
    .empty{padding:32px;text-align:center;color:#999;font-size:15px}

     .kpis{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;margin-bottom:24px}
     .kpi{padding:16px 18px;border:1px solid #eeeaf3;border-radius:12px;background:#fcfbfd;display:flex;flex-direction:column;gap:4px}
     .kpi.accent{background:#f5effd;border-color:#e4d5f6}
     .kpi-label{font-size:12px;color:#82798d;font-weight:600}
     .kpi strong{font-size:23px;color:#29242e}
     .kpi small{font-size:11px;color:#aaa2b0}
     .chart-legend{display:flex;gap:18px;justify-content:flex-end;margin:-4px 0 8px;color:#706879;font-size:12px}
     .chart-legend span{display:flex;align-items:center;gap:6px}
     .legend-dot{display:inline-block;width:9px;height:9px;border-radius:50%}
     .legend-dot.sales{background:#4CAF50}.legend-dot.deposits{background:#8e6cc6}
     .chart-shell{display:grid;grid-template-columns:72px 1fr;gap:10px;margin:4px 0 24px}
     .chart-scale{height:250px;padding:0 0 42px;display:flex;flex-direction:column;justify-content:space-between;align-items:flex-end;color:#a19aa9;font-size:11px}
     .barchart{position:relative;display:flex;align-items:flex-end;gap:16px;height:250px;padding:0 18px 42px;overflow-x:auto;background:repeating-linear-gradient(to bottom,transparent 0,transparent 61px,#eeeaf3 62px);border-bottom:1px solid #dcd6e3}
     .bc-col{display:flex;flex-direction:column;align-items:center;justify-content:flex-end;flex:0 0 110px;height:100%;position:relative}
     .bc-bars{height:100%;display:flex;align-items:flex-end;justify-content:center;gap:5px}
     .bc-bar{width:30px;border-radius:7px 7px 2px 2px;min-height:4px;transition:height .4s ease}
     .bc-bar.sales{background:linear-gradient(180deg,#66c568,#4CAF50);box-shadow:0 6px 14px rgba(76,175,80,.22)}
     .bc-bar.deposits{background:linear-gradient(180deg,#a78bdb,#8e6cc6);box-shadow:0 6px 14px rgba(142,108,198,.18)}
     .bc-values{display:flex;gap:5px;margin:8px 0 5px;font-size:10px;color:#40394a;font-weight:700;white-space:nowrap}
     .bc-values span:first-child{color:#4CAF50}.bc-values span:last-child{color:#8e6cc6}
     .bc-lbl{font-size:11px;color:#777080;white-space:nowrap;text-align:center;max-width:100%;overflow:hidden;text-overflow:ellipsis}

    .tbl{display:flex;flex-direction:column;border-top:1px solid rgba(0,0,0,.06)}
     .tr{display:grid;grid-template-columns:1fr 120px 120px 140px;gap:12px;padding:12px 10px;border-bottom:1px solid rgba(0,0,0,.05);font-size:14px}
    .th{font-weight:600;color:#666;font-size:12px;text-transform:uppercase;border-bottom:2px solid rgba(0,0,0,.06)}

     .hchart{display:flex;flex-direction:column;gap:8px}
     .hc-row{display:grid;grid-template-columns:28px 1fr 200px 120px 120px;gap:10px;align-items:center;padding:10px 0;border-bottom:1px solid rgba(0,0,0,.05);font-size:14px}
    .hc-rank{font-weight:700;color:#8e6cc6;text-align:center}
     .hc-bar-wrap{background:#f1eef5;border-radius:7px;height:26px;overflow:hidden}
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
       .tc{padding:16px}.kpis{grid-template-columns:1fr}.rep-head h2{font-size:27px}
      .hc-row{grid-template-columns:24px 1fr 100px}
      .hc-det,.hc-tot{display:none}
       .tr{grid-template-columns:1fr 90px 90px 100px;font-size:12px}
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

  get maxGrafica() {
    return Math.max(...this.ventas.flatMap(v => [v.total, v.abonos]), 1);
  }
  get maxProdCant() { return Math.max(...this.productos.map(p => p.cantidad), 1); }
  get maxCliVentas() { return Math.max(...this.clientes.map(c => c.ventas), 1); }
  get totalVentasPeriodo() { return this.ventas.reduce((sum, venta) => sum + venta.total, 0); }
  get totalIngresosPeriodo() { return this.ventas.reduce((sum, venta) => sum + venta.ingresos, 0); }
  get cantidadVentasPeriodo() { return this.ventas.reduce((sum, venta) => sum + venta.cantidad, 0); }
  get promedioVenta() { return this.cantidadVentasPeriodo ? this.totalIngresosPeriodo / this.cantidadVentasPeriodo : 0; }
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
