import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators, FormControl } from '@angular/forms';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';
import { ClientesService } from './clientes.service';
import { Cliente } from './clientes.model';
import { NotifyService } from '../shared/notify.service';
import { PaginationService } from '../shared/pagination.service';
import { PaginationComponent } from '../shared/pagination.component';

@Component({
  selector: 'app-clientes',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, PaginationComponent],
  template: `
    <section class="head">
      <h2>Gestión de Clientes</h2>
      <div class="actions">
        <button class="btn" (click)="crearNuevo()">+ Nuevo Cliente</button>
        <button class="btn ghost" (click)="recargar()">↻ Actualizar</button>
      </div>
    </section>

    <div class="search-section">
      <input
        type="text"
        class="search-input"
        placeholder="Buscar por nombre, teléfono o email..."
        [formControl]="searchControl"
      />
      <span class="search-info" *ngIf="filtrados().length !== clientes().length">
        {{ filtrados().length }} de {{ clientes().length }} coincidencias
      </span>
    </div>

    <div *ngIf="cargando()" class="loading">⟳ Cargando clientes...</div>
    <div *ngIf="error() as err" class="error-banner">{{ err }}</div>

    <div class="table-container" *ngIf="!cargando() && filtrados().length > 0">
      <div class="table">
        <div class="trow thead">
          <div class="col-id">ID</div>
          <div class="col-nombre">Nombre</div>
          <div class="col-tel">Teléfono</div>
          <div class="col-email">Email</div>
          <div class="col-estatus">Estatus</div>
          <div class="col-actions">Acciones</div>
        </div>

        <div
          class="trow"
          *ngFor="let cliente of paginatedClientes(); trackBy: trackById"
        >
          <div class="col-id">{{ cliente.id }}</div>
          <div class="col-nombre">{{ cliente.nombre }}</div>
          <div class="col-tel">{{ cliente.telefono || '—' }}</div>
          <div class="col-email">{{ cliente.email || '—' }}</div>
          <div class="col-estatus">
            <span class="badge" [class.active]="cliente.estatus === 'ACTIVO'">
              {{ cliente.estatus || 'ACTIVO' }}
            </span>
          </div>
          <div class="col-actions">
            <button class="btn-mini" (click)="editarCliente(cliente)" title="Editar">✎ Editar</button>
            <button class="btn-mini danger" (click)="eliminarCliente(cliente)" title="Eliminar">🗑️ Borrar</button>
          </div>
        </div>
      </div>

      <app-pagination
        [currentPage]="pagination.currentPage()"
        [totalPages]="totalPages()"
        [totalItems]="clientes().length"
        [pageSize]="pagination.pageSize()"
        (previousPage$)="pagination.previousPage()"
        (nextPage$)="pagination.nextPage()"
        (goToPage$)="pagination.goToPage($event)"
        (pageSizeChange$)="onPageSizeChange($event)"
      ></app-pagination>
    </div>

    <div *ngIf="!cargando() && filtrados().length === 0" class="no-results">
      {{ clientes().length === 0 ? 'No hay clientes registrados' : 'Sin resultados para tu búsqueda' }}
    </div>

    <div class="modal" *ngIf="mostrarForm()" (click)="cancelarForm()">
      <div class="card" (click)="$event.stopPropagation()">
        <h3>{{ modoEdicion() ? 'Editar Cliente' : 'Nuevo Cliente' }}</h3>

        <form [formGroup]="form" (ngSubmit)="guardarCliente()" autocomplete="off">
          <label>
            Nombre *
            <input type="text" formControlName="nombre" />
            <span class="field-error" *ngIf="form.get('nombre')?.hasError('required') && form.get('nombre')?.touched">
              El nombre es obligatorio
            </span>
          </label>

          <label>
            Teléfono
            <input type="text" formControlName="telefono" placeholder="Ej: 55-1234-5678" />
          </label>

          <label>
            Email
            <input type="email" formControlName="email" />
            <span class="field-error" *ngIf="form.get('email')?.hasError('email') && form.get('email')?.touched">
              Email inválido
            </span>
          </label>

          <label *ngIf="modoEdicion()">
            Estatus
            <select formControlName="estatus">
              <option value="ACTIVO">Activo</option>
              <option value="INACTIVO">Inactivo</option>
            </select>
          </label>

          <div class="form-actions">
            <button type="button" class="btn ghost" (click)="cancelarForm()">Cancelar</button>
            <button type="submit" class="btn" [disabled]="form.invalid || guardando()">
              {{ guardando() ? 'Guardando...' : 'Guardar' }}
            </button>
          </div>
        </form>
      </div>
    </div>
  `,
  styles: [`
    .head {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 24px;
      flex-wrap: wrap;
      gap: 16px;
    }
    h2 {
      margin: 0;
      font-size: 28px;
      color: #1d1d1d;
    }
    .actions { display: flex; gap: 10px; }
    .btn {
      padding: 10px 16px;
      background: #8e6cc6;
      color: #fff;
      border: none;
      border-radius: 8px;
      cursor: pointer;
      font-weight: 500;
      transition: all 0.2s;
    }
    .btn:hover { background: #7b59b6; transform: translateY(-2px); box-shadow: 0 4px 12px rgba(142,108,198,0.3); }
    .btn.ghost { background: transparent; color: #8e6cc6; border: 1px solid rgba(0,0,0,.12); }
    .btn.ghost:hover { background: rgba(142,108,198,0.1); transform: none; box-shadow: none; }
    .btn:disabled { opacity: 0.5; cursor: not-allowed; transform: none; box-shadow: none; }
    .search-section {
      display: flex;
      align-items: center;
      gap: 12px;
      margin-bottom: 20px;
    }
    .search-input {
      flex: 1;
      max-width: 400px;
      padding: 10px 14px;
      border: 1px solid rgba(0,0,0,.12);
      border-radius: 8px;
      font-size: 14px;
      transition: border-color 0.2s;
    }
    .search-input:focus {
      outline: none;
      border-color: #8e6cc6;
      box-shadow: 0 0 0 2px rgba(142,108,198,0.1);
    }
    .search-info { font-size: 12px; color: #999; }
    .loading, .error-banner {
      padding: 16px;
      border-radius: 8px;
      text-align: center;
      margin-bottom: 20px;
    }
    .loading { background: #f0f0f0; color: #666; }
    .error-banner { background: #fee; color: #c33; border: 1px solid #fcc; }
    .table-container {
      background: #fff;
      border-radius: 8px;
      border: 1px solid rgba(0,0,0,.08);
      overflow: hidden;
      margin-bottom: 20px;
    }
    .table { display: flex; flex-direction: column; }
    .trow {
      display: grid;
      grid-template-columns: 50px 150px 130px 1fr 90px 1fr;
      gap: 12px;
      padding: 12px;
      border-bottom: 1px solid rgba(0,0,0,.08);
      align-items: center;
    }
    .trow:last-child { border-bottom: none; }
    .thead { background: #f9f9f9; font-weight: 600; color: #666; font-size: 13px; text-transform: uppercase; }
    .trow:hover:not(.thead) { background: rgba(0,0,0,.01); }
    .col-id { font-weight: 500; }
    .badge {
      display: inline-block;
      padding: 4px 10px;
      border-radius: 12px;
      font-size: 12px;
      font-weight: 500;
      background: #fee;
      color: #c33;
    }
    .badge.active { background: #efe; color: #333; }
    .col-actions {
      display: flex;
      gap: 6px;
      justify-content: flex-end;
    }
    .btn-mini {
      padding: 6px 10px;
      background: #f0f0f0;
      border: none;
      border-radius: 6px;
      font-size: 12px;
      cursor: pointer;
      transition: all 0.2s;
      white-space: nowrap;
    }
    .btn-mini:hover { background: #e0e0e0; }
    .btn-mini.danger:hover { background: #fee; color: #c33; }
    .no-results {
      padding: 48px 20px;
      text-align: center;
      color: #999;
      background: #f9f9f9;
      border-radius: 8px;
    }
    .modal {
      position: fixed; inset: 0;
      background: rgba(0,0,0,.35);
      display: grid; place-items: center;
      z-index: 500;
    }
    .card {
      width: min(520px, 92vw);
      background: #fff;
      border-radius: 14px;
      padding: 20px;
      border: 1px solid rgba(0,0,0,.08);
      box-shadow: 0 18px 40px rgba(0,0,0,.25);
    }
    .card h3 { margin: 0 0 16px; }
    label { display: grid; gap: 4px; margin: 12px 0; font-weight: 500; }
    input, select {
      padding: 10px 12px;
      border: 1px solid rgba(0,0,0,.12);
      border-radius: 8px;
      font-size: 14px;
      background: #fff;
      outline: none;
    }
    input:focus, select:focus {
      border-color: #8e6cc6;
      box-shadow: 0 0 0 2px rgba(142,108,198,0.1);
    }
    .field-error { color: #c33; font-size: 12px; font-weight: 400; }
    .form-actions { display: flex; justify-content: flex-end; gap: 10px; margin-top: 16px; }
    @media (max-width: 1024px) {
      .trow { grid-template-columns: 1fr; }
      .thead { display: none; }
      .trow { display: block; padding: 16px; margin-bottom: 12px; background: #fff; border: 1px solid rgba(0,0,0,.08); border-radius: 8px; }
      .col-actions { justify-content: flex-start; flex-wrap: wrap; }
    }
  `]
})
export class ClientesComponent implements OnInit {
  private api = inject(ClientesService);
  private fb = inject(FormBuilder);
  private notify = inject(NotifyService);
  readonly pagination = inject(PaginationService);

  clientes = signal<Cliente[]>([]);
  searchControl = new FormControl('');
  filtrados = computed(() => {
    const search = this.searchControl.value?.toLowerCase() ?? '';
    if (!search) return this.clientes();
    return this.clientes().filter(c =>
      c.nombre.toLowerCase().includes(search) ||
      (c.telefono && c.telefono.toLowerCase().includes(search)) ||
      (c.email && c.email.toLowerCase().includes(search))
    );
  });
  paginatedClientes = computed(() => {
    const items = this.filtrados();
    const offset = this.pagination.getOffset();
    return items.slice(offset, offset + this.pagination.pageSize());
  });
  totalPages = computed(() =>
    Math.ceil(this.filtrados().length / this.pagination.pageSize())
  );

  cargando = signal(false);
  error = signal<string | null>(null);
  mostrarForm = signal(false);
  modoEdicion = signal<boolean>(false);
  clienteEnEdicion = signal<Cliente | null>(null);
  guardando = signal(false);

  form: FormGroup;

  constructor() {
    this.form = this.fb.group({
      nombre: ['', Validators.required],
      telefono: [''],
      email: ['', Validators.email],
      estatus: ['ACTIVO']
    });
  }

  ngOnInit() {
    this.cargarDatos();
    this.searchControl.valueChanges
      .pipe(debounceTime(300), distinctUntilChanged())
      .subscribe(() => this.pagination.reset());
  }

  private cargarDatos() {
    this.cargando.set(true);
    this.error.set(null);
    this.api.listar().subscribe({
      next: clientes => {
        this.clientes.set(clientes);
        this.pagination.setTotal(clientes.length);
        this.cargando.set(false);
      },
      error: err => {
        this.error.set(err?.error?.message ?? 'Error al cargar clientes');
        this.cargando.set(false);
      }
    });
  }

  recargar() {
    this.cargarDatos();
    this.notify.info('Clientes actualizados');
  }

  crearNuevo() {
    this.modoEdicion.set(false);
    this.clienteEnEdicion.set(null);
    this.form.reset({ nombre: '', telefono: '', email: '', estatus: 'ACTIVO' });
    this.mostrarForm.set(true);
  }

  editarCliente(cliente: Cliente) {
    this.modoEdicion.set(true);
    this.clienteEnEdicion.set(cliente);
    this.form.patchValue(cliente);
    this.mostrarForm.set(true);
  }

  guardarCliente() {
    if (this.form.invalid) return;
    this.guardando.set(true);
    const data = this.form.value;

    if (this.modoEdicion()) {
      const id = this.clienteEnEdicion()?.id;
      if (!id) return;
      this.api.actualizar(id, data).subscribe({
        next: () => {
          this.notify.success('Cliente actualizado');
          this.cerrarForm();
          this.cargarDatos();
        },
        error: err => {
          this.notify.error(err?.error?.message ?? 'Error actualizando cliente');
          this.guardando.set(false);
        }
      });
    } else {
      this.api.crear(data).subscribe({
        next: () => {
          this.notify.success('Cliente creado');
          this.cerrarForm();
          this.cargarDatos();
        },
        error: err => {
          this.notify.error(err?.error?.message ?? 'Error creando cliente');
          this.guardando.set(false);
        }
      });
    }
  }

  cancelarForm() {
    if (this.mostrarForm()) this.cerrarForm();
  }

  private cerrarForm() {
    this.mostrarForm.set(false);
    this.clienteEnEdicion.set(null);
    this.guardando.set(false);
  }

  async eliminarCliente(cliente: Cliente) {
    if (!cliente.id) return;
    const ok = await this.notify.confirm(
      `¿Eliminar cliente "${cliente.nombre}"?`,
      { okText: 'Eliminar', cancelText: 'Cancelar', title: 'Eliminar Cliente' }
    );
    if (!ok) return;
    this.api.eliminar(cliente.id).subscribe({
      next: () => {
        this.notify.success('Cliente eliminado');
        this.cargarDatos();
      },
      error: err => {
        this.notify.error(err?.error?.message ?? 'Error eliminando cliente');
      }
    });
  }

  onPageSizeChange(size: number) {
    this.pagination.setPageSize(size);
  }

  trackById(index: number, cliente: Cliente): number {
    return cliente.id ?? index;
  }
}
