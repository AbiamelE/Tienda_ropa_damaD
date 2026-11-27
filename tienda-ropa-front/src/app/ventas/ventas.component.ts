import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { forkJoin } from 'rxjs';
import { VentasService } from './ventas.service';
import { ClientesService } from '../clientes/clientes.service';
import { ProductosService } from '../productos/productos.service';
import { Cliente } from '../clientes/clientes.model';
import { Producto, Variante } from '../productos/productos.model';
import { LineaVenta } from './ventas.model';
import { NotifyService } from '../shared/notify.service';

@Component({
  selector: 'app-ventas',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="head">
      <h2>Registrar Venta</h2>
      <div class="tabs">
        <button class="tab" [class.active]="tab==='nueva'" (click)="tab='nueva'">Nueva Venta</button>
        <button class="tab" [class.active]="tab==='historial'" (click)="tab='historial'">Historial</button>
      </div>
    </div>

    <div *ngIf="tab==='nueva'" class="card-form">
      <div class="cliente-section">
        <label>Cliente (opcional)</label>
        <input type="text" placeholder="Buscar cliente por nombre..." [(ngModel)]="cliBusqueda"
          (input)="filtrarClientes()" />
        <div class="drop" *ngIf="cliFiltrados.length>0 && !cliSel">
          <div class="drop-item" *ngFor="let c of cliFiltrados" (click)="selCliente(c)">
            {{ c.nombre }} <small>{{ c.telefono }}</small>
          </div>
        </div>
        <div class="tag" *ngIf="cliSel as c">
          {{ c.nombre }} <button class="btn-xs" (click)="cliSel=null">x</button>
        </div>
      </div>

      <div class="items-head">
        <strong>Productos ({{ lineas.length }})</strong>
        <button class="btn" (click)="abrirBuscarProd()">+ Agregar</button>
      </div>

      <div class="itbl" *ngIf="lineas.length>0">
        <div class="itr ih">
          <span>Producto</span><span>Variante</span><span>Cant</span><span>Precio</span><span>Subtotal</span><span></span>
        </div>
        <div class="itr" *ngFor="let item of lineas; let i=index">
          <span>{{ item.sku }}<br/><small>{{ item.descripcion }}</small></span>
          <span><small *ngIf="item.talla">T.{{ item.talla }}</small> <small *ngIf="item.color">{{ item.color }}</small></span>
          <span>{{ item.cantidad }}</span>
          <span>{{ item.precio | currency }}</span>
          <span>{{ (item.cantidad * item.precio) | currency }}</span>
          <span><button class="btn-xs danger" (click)="quitarLinea(i)">X</button></span>
        </div>
      </div>
      <div class="empty" *ngIf="lineas.length===0">Sin productos</div>

      <div class="total-row" *ngIf="lineas.length>0">
        <strong>Total: {{ totalVenta() | currency }}</strong>
      </div>

      <div class="form-actions" *ngIf="lineas.length>0">
        <button class="btn ghost" (click)="limpiar()">Limpiar</button>
        <button class="btn" (click)="registrar()" [disabled]="enviando">
          {{ enviando ? 'Registrando...' : 'Cobrar Venta' }}
        </button>
      </div>
    </div>

    <div *ngIf="tab==='historial'" class="card-form">
      <div class="busq">
       <input type="number" placeholder="ID de venta..." [(ngModel)]="ventaId" />
       <button class="btn" (click)="buscarVenta()" [disabled]="!ventaId">Buscar</button>
      </div>
      <div class="busq fechas">
        <label>Fecha exacta <input type="date" [(ngModel)]="fechaConsulta" /></label>
        <label>Desde <input type="date" [(ngModel)]="desdeConsulta" /></label>
        <label>Hasta <input type="date" [(ngModel)]="hastaConsulta" /></label>
        <button class="btn" (click)="buscarPorFechas()">Buscar por fecha</button>
        <button class="btn ghost" (click)="limpiarBusquedaFechas()">Limpiar</button>
      </div>
      <div *ngFor="let v of ventasResp" class="vd">
        <div class="vd-h"><strong>Venta #{{ v.id }}</strong> <small>{{ v.fecha }}</small></div>
        <div class="vd-c"><small>Cliente: </small><strong>{{ v.cliente?.nombre || 'Mostrador' }}</strong></div>
        <div class="vd-c"><small>Registró: </small><strong>{{ v.usuario?.nombre || '-' }}</strong></div>
        <div class="itbl">
          <div class="itr ih"><span>Producto</span><span>Variante</span><span>Cant</span><span>Precio</span><span>Subtotal</span></div>
          <div class="itr" *ngFor="let d of v.detalles">
            <span>{{ d.variante.producto?.sku }}<br/><small>{{ d.variante.producto?.descripcion }}</small></span>
            <span><small>T.{{ d.variante.talla }}{{ d.variante.color ? ' / '+d.variante.color : '' }}</small></span>
            <span>{{ d.cantidad }}</span>
            <span>{{ d.precio | currency }}</span>
            <span>{{ (d.cantidad*d.precio) | currency }}</span>
          </div>
        </div>
        <div class="total-row">Total: <strong>{{ v.total | currency }}</strong></div>
      </div>
      <div *ngIf="errBusq" class="error">{{ errBusq }}</div>
    </div>

    <div class="modal" *ngIf="mostrarBusq" (click)="cerrarBusq()">
      <div class="card-lg" (click)="$event.stopPropagation()">
        <h3>Agregar Producto</h3>
        <input type="text" class="full" placeholder="Buscar por SKU o descripcion..." [(ngModel)]="prodBusqueda"
          (input)="filtrarProds()" />
        <div class="pgrid">
          <div class="pc" *ngFor="let p of prodFiltrados" (click)="selProducto(p)"
            [class.sel]="prodSel?.id===p.id">
            <div class="sku">{{ p.sku }}</div>
            <div class="desc">{{ p.descripcion }}</div>
          </div>
          <div *ngIf="prodFiltrados.length===0" class="empty">Sin resultados</div>
        </div>
        <div *ngIf="prodSel && vars.length>0">
          <h4>Variante</h4>
          <div class="vgrid">
            <div class="vc" *ngFor="let v of vars" (click)="selVariante(v)"
              [class.sel]="varSel?.id===v.id">
              T.{{ v.talla || 'Unica' }} <small>{{ v.color }}</small>
            </div>
          </div>
        </div>
        <div *ngIf="varSel" class="add-form">
          <label>Cant: <input type="number" [(ngModel)]="cant" min="1" /></label>
           <label>Precio establecido: <input type="number" [(ngModel)]="precio" readonly /></label>
          <button class="btn" (click)="agregarLinea()" [disabled]="!cant||!precio">Agregar</button>
        </div>
        <div class="form-actions"><button class="btn ghost" (click)="cerrarBusq()">Cerrar</button></div>
      </div>
    </div>
  `,
  styles: [`
    .head{display:flex;justify-content:space-between;align-items:center;margin-bottom:24px;flex-wrap:wrap;gap:16px}
    h2{margin:0;font-size:28px;color:#1d1d1d}
    .tabs{display:flex;gap:4px;background:#f0f0f0;border-radius:10px;padding:3px}
    .tab{padding:8px 20px;border:none;background:transparent;border-radius:8px;cursor:pointer;font-size:14px;font-weight:500;color:#666}
    .tab.active{background:#fff;color:#8e6cc6;box-shadow:0 1px 4px rgba(0,0,0,.08)}
    .btn{padding:10px 16px;background:#8e6cc6;color:#fff;border:none;border-radius:8px;cursor:pointer;font-weight:500}
    .btn:hover{background:#7b59b6}
    .btn.ghost{background:transparent;color:#8e6cc6;border:1px solid rgba(0,0,0,.12)}
    .btn.ghost:hover{background:rgba(142,108,198,.1)}
    .btn:disabled{opacity:.5;cursor:not-allowed}
    .btn-xs{padding:3px 8px;border:1px solid rgba(0,0,0,.12);background:#fff;border-radius:4px;cursor:pointer;font-size:11px}
    .btn-xs.danger{color:#c33}
    .card-form{background:#fff;border-radius:12px;border:1px solid rgba(0,0,0,.08);padding:20px;margin-bottom:20px}
    .cliente-section{margin-bottom:16px;position:relative}
    .cliente-section label{font-weight:500;display:block;margin-bottom:4px}
    .cliente-section input{width:100%;max-width:400px;padding:8px 12px;border:1px solid rgba(0,0,0,.12);border-radius:8px;font-size:14px;box-sizing:border-box}
    .cliente-section input:focus{outline:none;border-color:#8e6cc6}
    .drop{position:absolute;top:100%;left:0;max-width:400px;width:100%;background:#fff;border:1px solid rgba(0,0,0,.12);border-radius:8px;max-height:180px;overflow-y:auto;z-index:10;box-shadow:0 8px 24px rgba(0,0,0,.12)}
    .drop-item{padding:8px 12px;cursor:pointer;font-size:14px;border-bottom:1px solid rgba(0,0,0,.04)}
    .drop-item:hover{background:rgba(142,108,198,.06)}
    .tag{display:inline-flex;align-items:center;gap:6px;padding:6px 12px;background:rgba(142,108,198,.1);border-radius:8px;font-size:14px;font-weight:500}
    .items-head{display:flex;justify-content:space-between;align-items:center;margin:16px 0 12px;padding-top:16px;border-top:1px solid rgba(0,0,0,.08)}
    .itbl{display:flex;flex-direction:column}
    .itr{display:grid;grid-template-columns:1fr 100px 60px 80px 90px 40px;gap:8px;padding:8px;border-bottom:1px solid rgba(0,0,0,.04);align-items:center;font-size:14px}
    .ih{font-weight:600;color:#666;font-size:12px;text-transform:uppercase;background:#f9f9f9;border-radius:6px}
    .itr small{color:#999;font-size:11px}
    .empty{text-align:center;padding:24px;color:#999}
    .total-row{text-align:right;padding:12px 8px 0;font-size:18px}
    .form-actions{display:flex;justify-content:flex-end;gap:10px;margin-top:12px}
     .busq{display:flex;gap:10px;margin-bottom:16px}
     .fechas{align-items:end;flex-wrap:wrap}
     .fechas label{display:flex;flex-direction:column;gap:4px;font-size:12px;color:#666}
    .busq input{flex:1;max-width:200px;padding:8px 12px;border:1px solid rgba(0,0,0,.12);border-radius:8px;font-size:14px}
    .busq input:focus{outline:none;border-color:#8e6cc6}
    .vd{border-top:1px solid rgba(0,0,0,.08);padding-top:16px}
    .vd-h{display:flex;justify-content:space-between;align-items:center}
    .vd-c{margin:8px 0 16px}
    .error{padding:10px;background:#fee;color:#c33;border-radius:8px;margin-top:12px}
    .modal{position:fixed;inset:0;background:rgba(0,0,0,.35);display:grid;place-items:center;z-index:500}
    .card-lg{width:min(680px,92vw);background:#fff;border-radius:14px;padding:20px;border:1px solid rgba(0,0,0,.08);box-shadow:0 18px 40px rgba(0,0,0,.25);max-height:85vh;overflow-y:auto}
    h3{margin:0 0 12px}
    h4{margin:10px 0 6px;font-size:14px;color:#666}
    .full{width:100%;box-sizing:border-box;padding:8px 12px;border:1px solid rgba(0,0,0,.12);border-radius:8px;font-size:14px;margin-bottom:10px}
    .full:focus{outline:none;border-color:#8e6cc6}
    .pgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:8px;max-height:200px;overflow-y:auto}
    .pc{padding:8px;border:1px solid rgba(0,0,0,.08);border-radius:8px;cursor:pointer;font-size:13px}
    .pc:hover,.pc.sel{border-color:#8e6cc6;background:rgba(142,108,198,.08)}
    .sku{font-weight:600}
    .desc{color:#666;font-size:12px}
    .vgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(140px,1fr));gap:8px}
    .vc{padding:8px;border:1px solid rgba(0,0,0,.08);border-radius:8px;cursor:pointer;font-size:13px;text-align:center}
    .vc:hover,.vc.sel{border-color:#8e6cc6;background:rgba(142,108,198,.08)}
    .add-form{display:flex;gap:12px;align-items:flex-end;margin-top:12px;padding-top:12px;border-top:1px solid rgba(0,0,0,.08);flex-wrap:wrap}
    .add-form label{font-weight:500;font-size:13px}
    .add-form input{padding:6px 10px;border:1px solid rgba(0,0,0,.12);border-radius:6px;font-size:13px;width:80px;margin-top:2px}
    @media(max-width:768px){
      .itr{grid-template-columns:1fr 1fr;display:block;padding:12px;margin-bottom:8px;border:1px solid rgba(0,0,0,.08);border-radius:8px}
      .ih{display:none}
    }
  `]
})
export class VentasComponent implements OnInit {
  private ventasSvc = inject(VentasService);
  private clientesSvc = inject(ClientesService);
  private productosSvc = inject(ProductosService);
  private notify = inject(NotifyService);

  tab: 'nueva' | 'historial' = 'nueva';

  clientes: Cliente[] = [];
  cliBusqueda = '';
  cliSel: Cliente | null = null;
  get cliFiltrados() {
    if (!this.cliBusqueda || this.cliSel) return [];
    return this.clientes.filter(c => c.nombre.toLowerCase().includes(this.cliBusqueda.toLowerCase())).slice(0, 10);
  }

  lineas: LineaVenta[] = [];
  totalVenta = () => this.lineas.reduce((s, l) => s + l.cantidad * l.precio, 0);
  enviando = false;

  productos: Producto[] = [];
  prodBusqueda = '';
  prodSel: Producto | null = null;
  varSel: Variante | null = null;
  vars: Variante[] = [];
  cant = 1;
  precio = 0;
  mostrarBusq = false;
  get prodFiltrados() {
    const q = this.prodBusqueda.toLowerCase();
    if (!q) return this.productos.slice(0, 20);
    return this.productos.filter(p => p.sku.toLowerCase().includes(q) || p.descripcion.toLowerCase().includes(q));
  }

  ventaId: number | null = null;
  ventasResp: any[] = [];
  fechaConsulta = '';
  desdeConsulta = '';
  hastaConsulta = '';
  errBusq = '';

  ngOnInit() {
    forkJoin({
      clientes: this.clientesSvc.listar(),
      productos: this.productosSvc.listarProductos()
    }).subscribe({
      next: (res) => { this.clientes = res.clientes; this.productos = res.productos; },
      error: () => this.notify.error('Error al cargar datos')
    });
  }

  filtrarClientes() { /* triggers getter */ }
  filtrarProds() { /* triggers getter */ }

  selCliente(c: Cliente) { this.cliSel = c; this.cliBusqueda = ''; }

  abrirBuscarProd() {
    this.mostrarBusq = true;
    this.prodBusqueda = '';
    this.prodSel = null;
    this.varSel = null;
    this.vars = [];
    this.cant = 1;
    this.precio = 0;
  }

  cerrarBusq() { this.mostrarBusq = false; }

  selProducto(p: Producto) {
    this.prodSel = p;
    this.varSel = null;
    this.cant = 1;
    this.precio = 0;
    if (p.id) this.productosSvc.listarVariantes(p.id).subscribe(v => this.vars = v);
  }

   selVariante(v: Variante) {
     this.varSel = v;
     this.precio = v.producto?.precio ?? this.prodSel?.precio ?? 0;
   }

  agregarLinea() {
    const p = this.prodSel;
    const v = this.varSel;
    if (!p || !v || !this.cant || !this.precio) return;
    this.lineas.push({
      varianteId: v.id!,
      sku: p.sku,
      descripcion: p.descripcion,
      talla: v.talla,
      color: v.color,
      cantidad: this.cant,
      precio: this.precio
    });
    this.cerrarBusq();
    this.notify.success('Producto agregado');
  }

  quitarLinea(i: number) { this.lineas.splice(i, 1); }

  limpiar() { this.lineas = []; this.cliSel = null; }

  registrar() {
    if (this.lineas.length === 0) return;
    this.enviando = true;
    const body: any = {
      detalles: this.lineas.map(l => ({ variante: { id: l.varianteId }, cantidad: l.cantidad, precio: l.precio }))
    };
    if (this.cliSel?.id) body.cliente = { id: this.cliSel.id };

    this.ventasSvc.crear(body).subscribe({
      next: (id) => {
        this.notify.success('Venta #' + id + ' registrada');
        this.limpiar();
        this.enviando = false;
      },
      error: (err) => {
        this.notify.error(err?.error?.message ?? 'Error registrando venta');
        this.enviando = false;
      }
    });
  }

  buscarVenta() {
    if (!this.ventaId) return;
    this.errBusq = '';
    this.ventasResp = [];
    this.ventasSvc.obtener(this.ventaId).subscribe({
      next: (v) => this.ventasResp = [v],
      error: () => this.errBusq = 'Venta no encontrada'
    });
  }

  buscarPorFechas() {
    this.errBusq = '';
    this.ventasResp = [];
    const filtros = {
      fecha: this.fechaConsulta || undefined,
      desde: this.desdeConsulta || undefined,
      hasta: this.hastaConsulta || undefined
    };
    if (!filtros.fecha && !filtros.desde && !filtros.hasta) {
      this.errBusq = 'Indica una fecha o un rango de fechas';
      return;
    }
    if (filtros.fecha && (filtros.desde || filtros.hasta)) {
      this.errBusq = 'Usa fecha exacta o rango, no ambos';
      return;
    }
    this.ventasSvc.buscarPorFechas(filtros).subscribe({
      next: (ventas) => {
        this.ventasResp = ventas;
        if (ventas.length === 0) this.errBusq = 'No hay ventas en ese período';
      },
      error: (err) => this.errBusq = err?.error?.error || 'No se pudieron consultar las ventas'
    });
  }

  limpiarBusquedaFechas() {
    this.fechaConsulta = '';
    this.desdeConsulta = '';
    this.hastaConsulta = '';
    this.ventasResp = [];
    this.errBusq = '';
  }
}
