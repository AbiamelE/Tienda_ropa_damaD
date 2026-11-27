import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { forkJoin, of } from 'rxjs';
import { ClientesService } from '../clientes/clientes.service';
import { ProductosService } from '../productos/productos.service';
import { UsuariosService } from '../usuarios/usuarios.service';
import { ApartadosService } from '../apartados/apartados.service';
import { NotifyService } from '../shared/notify.service';
import { AuthService } from '../auth/auth.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="dash">
      <div class="dash-head">
        <h2>Panel Principal</h2>
        <small>Resumen del sistema</small>
      </div>

      <div class="grid">
        <div class="card clients">
          <div class="card-icon">&#128101;</div>
          <div class="card-num">{{ stats.clientes }}</div>
          <div class="card-label">Clientes</div>
          <a routerLink="/clientes" class="card-link">Ver todos</a>
        </div>

        <div class="card products">
          <div class="card-icon">&#128230;</div>
          <div class="card-num">{{ stats.productos }}</div>
          <div class="card-label">Productos</div>
          <a routerLink="/productos" class="card-link">Ver catálogo</a>
        </div>

        <div class="card apartados">
          <div class="card-icon">&#128197;</div>
          <div class="card-num">{{ stats.apartadosActivos }}</div>
          <div class="card-label">Apartados Activos</div>
          <a routerLink="/apartados" class="card-link">Gestionar</a>
        </div>

        <div class="card users" *ngIf="auth.hasRole('ADMIN')">
          <div class="card-icon">&#128100;</div>
          <div class="card-num">{{ stats.usuarios }}</div>
          <div class="card-label">Usuarios</div>
          <a routerLink="/usuarios" class="card-link">Administrar</a>
        </div>
      </div>

      <div class="row">
        <div class="panel recientes">
          <h3>Apartados Recientes</h3>
          <div class="rlist" *ngIf="recientes.length>0; else emptyR">
            <div class="ritem" *ngFor="let a of recientes">
              <span class="rcli">{{ a.cliente?.nombre || 'Mostrador' }}</span>
              <span class="rtotal">{{ a.total | currency }}</span>
              <span class="rest">{{ a.estatus }}</span>
            </div>
          </div>
          <ng-template #emptyR><div class="empty">Sin apartados recientes</div></ng-template>
        </div>

        <div class="panel accesos">
          <h3>Acceso Rápido</h3>
          <div class="qlinks">
            <a routerLink="/ventas" class="qlink">Registrar Venta</a>
            <a routerLink="/apartados" class="qlink">Nuevo Apartado</a>
            <a routerLink="/productos" class="qlink">Agregar Producto</a>
            <a routerLink="/clientes" class="qlink">Nuevo Cliente</a>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .dash{max-width:1200px;margin:0 auto}
    .dash-head{margin-bottom:28px}
    .dash-head h2{margin:0;font-size:28px;color:#1d1d1d}
    .dash-head small{color:#999}
    .grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:20px;margin-bottom:28px}
    .card{background:#fff;border-radius:14px;padding:20px;border:1px solid rgba(0,0,0,.06);box-shadow:0 4px 16px rgba(0,0,0,.04);display:flex;flex-direction:column}
    .card-icon{font-size:28px;margin-bottom:8px}
    .card-num{font-size:36px;font-weight:700;color:#1d1d1d;line-height:1.1}
    .card-label{font-size:14px;color:#666;margin:4px 0 12px}
    .card-link{font-size:13px;color:#8e6cc6;text-decoration:none;font-weight:500;margin-top:auto}
    .card-link:hover{text-decoration:underline}
    .row{display:grid;grid-template-columns:1fr 1fr;gap:20px;margin-bottom:28px}
    .panel{background:#fff;border-radius:14px;padding:20px;border:1px solid rgba(0,0,0,.06);box-shadow:0 4px 16px rgba(0,0,0,.04)}
    .panel h3{margin:0 0 16px;font-size:16px;color:#333}
    .rlist{display:flex;flex-direction:column}
    .ritem{display:grid;grid-template-columns:1fr 80px 90px;gap:8px;padding:8px 0;border-bottom:1px solid rgba(0,0,0,.04);font-size:14px;align-items:center}
    .rcli{font-weight:500}
    .rtotal{text-align:right}
    .rest{text-align:center;text-transform:uppercase;font-size:12px;font-weight:600;color:#2a2}
    .empty{text-align:center;padding:24px;color:#999;font-size:14px}
    .qlinks{display:grid;gap:8px}
    .qlink{display:block;padding:10px 14px;border:1px solid rgba(0,0,0,.08);border-radius:10px;color:#333;text-decoration:none;font-weight:500;transition:all .2s}
    .qlink:hover{background:rgba(142,108,198,.06);border-color:#8e6cc6;color:#8e6cc6}
    @media(max-width:768px){.row{grid-template-columns:1fr}}
  `]
})
export class DashboardComponent implements OnInit {
  private clientesSvc = inject(ClientesService);
  private productosSvc = inject(ProductosService);
  private usuariosSvc = inject(UsuariosService);
  private apartadosSvc = inject(ApartadosService);
  private notify = inject(NotifyService);
  public auth = inject(AuthService);

  stats = { clientes: 0, productos: 0, apartadosActivos: 0, usuarios: 0 };
  recientes: any[] = [];

  ngOnInit() {
    forkJoin({
      clientes: this.clientesSvc.listar(),
      productos: this.productosSvc.listarProductos(),
      usuarios: this.auth.hasRole('ADMIN') ? this.usuariosSvc.listar() : of([]),
      apartados: this.apartadosSvc.listar()
    }).subscribe({
      next: (res) => {
        this.stats.clientes = res.clientes.length;
        this.stats.productos = res.productos.length;
        this.stats.usuarios = res.usuarios.length;
        const activos = res.apartados.filter((a: any) => a.estatus === 'ACTIVO');
        this.stats.apartadosActivos = activos.length;
        this.recientes = res.apartados.slice(0, 8);
      },
      error: () => this.notify.error('Error al cargar datos del dashboard')
    });
  }
}
