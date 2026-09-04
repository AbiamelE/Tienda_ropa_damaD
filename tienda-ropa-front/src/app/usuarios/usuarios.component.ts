import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormControl } from '@angular/forms';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';
import { UsuariosService } from './usuarios.service';
import { Usuario, Rol } from './usuariomodel';
import { NotifyService } from '../shared/notify.service';
import { PaginationService } from '../shared/pagination.service';
import { PaginationComponent } from '../shared/pagination.component';
import { UsuarioFormComponent, UsuarioFormData } from './usuario-form.component';
import { UsuarioPasswordComponent } from './usuario-password.component';
import { UsuarioRolesComponent } from './usuario-roles.component';

/**
 * Componente: Gestión de Usuarios (Refactorizado)
 * 
 * Características:
 * - CRUD de usuarios
 * - Paginación y búsqueda
 * - Gestión de roles
 * - Cambio de contraseña
 * - Modal de confirmación
 * 
 * Sub-componentes:
 * - UsuarioFormComponent: Crear/Editar
 * - UsuarioPasswordComponent: Cambio de contraseña
 * - UsuarioRolesComponent: Gestión de roles
 * - PaginationComponent: Controles de paginación
 */
@Component({
  selector: 'app-usuarios',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    PaginationComponent,
    UsuarioFormComponent,
    UsuarioPasswordComponent,
    UsuarioRolesComponent
  ],
  template: `
    <!-- Header -->
    <section class="head">
      <h2>Gestión de Usuarios</h2>
      <div class="actions">
        <button class="btn" (click)="crearNuevo()">+ Nuevo Usuario</button>
        <button class="btn ghost" (click)="recargar()">↻ Actualizar</button>
      </div>
    </section>

    <!-- Búsqueda -->
    <div class="search-section">
      <input
        type="text"
        class="search-input"
        placeholder="Buscar por nombre o email..."
        [formControl]="searchControl"
      />
      <span class="search-info" *ngIf="filtrados().length !== usuarios().length">
        {{ filtrados().length }} de {{ usuarios().length }} coincidencias
      </span>
    </div>

    <!-- Estado -->
    <div *ngIf="cargando()" class="loading">⟳ Cargando usuarios...</div>
    <div *ngIf="error() as err" class="error-banner">{{ err }}</div>

    <!-- Tabla de Usuarios -->
    <div class="table-container" *ngIf="!cargando() && filtrados().length > 0">
      <div class="table">
        <div class="trow thead">
          <div class="col-id">ID</div>
          <div class="col-nombre">Nombre</div>
          <div class="col-email">Email</div>
          <div class="col-activo">Estado</div>
          <div class="col-actions">Acciones</div>
        </div>

        <div
          class="trow"
          *ngFor="let usuario of paginatedUsuarios(); trackBy: trackById"
        >
          <div class="col-id">{{ usuario.id }}</div>
          <div class="col-nombre">{{ usuario.nombre }}</div>
          <div class="col-email">{{ usuario.email }}</div>
          <div class="col-activo">
            <span class="badge" [class.active]="usuario.activo">
              {{ usuario.activo ? 'Activo' : 'Inactivo' }}
            </span>
          </div>
          <div class="col-actions">
            <button
              class="btn-mini"
              (click)="editarUsuario(usuario)"
              title="Editar usuario"
            >
              ✎ Editar
            </button>
            <button
              class="btn-mini"
              (click)="abrirPassword(usuario)"
              title="Cambiar contraseña"
            >
              🔑 Password
            </button>
            <button
              class="btn-mini"
              (click)="abrirRoles(usuario)"
              title="Gestionar roles"
            >
              👥 Roles
            </button>
            <button
              class="btn-mini danger"
              (click)="eliminarUsuario(usuario)"
              title="Eliminar usuario"
            >
              🗑️ Borrar
            </button>
          </div>
        </div>
      </div>

      <!-- Paginación -->
      <app-pagination
        [currentPage]="pagination.currentPage()"
        [totalPages]="totalPages()"
        [totalItems]="usuarios().length"
        [pageSize]="pagination.pageSize()"
        (previousPage$)="pagination.previousPage()"
        (nextPage$)="pagination.nextPage()"
        (goToPage$)="pagination.goToPage($event)"
        (pageSizeChange$)="onPageSizeChange($event)"
      ></app-pagination>
    </div>

    <!-- Sin resultados -->
    <div *ngIf="!cargando() && filtrados().length === 0" class="no-results">
      {{ usuarios().length === 0 ? 'No hay usuarios' : 'Sin resultados para tu búsqueda' }}
    </div>

    <!-- Formulario de Usuario -->
    <app-usuario-form
      *ngIf="mostrarForm()"
      [usuario]="usuarioEnEdicion()"
      [modoEdicion]="modoEdicion()"
      [enviando]="guardandoUsuario()"
      (guardar$)="guardarUsuario($event)"
      (cancelar$)="cancelarForm()"
    ></app-usuario-form>

    <!-- Modal de Contraseña -->
    <app-usuario-password
      *ngIf="usuarioPassword()"
      [usuario]="usuarioPassword()"
      [enviando]="guardandoPassword()"
      (guardar$)="guardarPassword($event)"
      (cancelar$)="cerrarPassword()"
    ></app-usuario-password>

    <!-- Panel de Roles -->
    <app-usuario-roles
      *ngIf="usuarioRoles()"
      [usuario]="usuarioRoles()"
      [roles]="roles()"
      [asignados]="rolesAsignados()"
      [guardando]="false"
      [guardandoIds]="guardandoRoles()"
      (toggle$)="toggleRol($event)"
      (cerrar$)="cerrarRoles()"
    ></app-usuario-roles>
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

    .actions {
      display: flex;
      gap: 10px;
    }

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

    .btn:hover {
      background: #7b59b6;
      transform: translateY(-2px);
      box-shadow: 0 4px 12px rgba(142, 108, 198, 0.3);
    }

    .btn.ghost {
      background: transparent;
      color: #8e6cc6;
      border: 1px solid rgba(0,0,0,.12);
    }

    .btn.ghost:hover {
      background: rgba(142, 108, 198, 0.1);
    }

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
      box-shadow: 0 0 0 2px rgba(142, 108, 198, 0.1);
    }

    .search-info {
      font-size: 12px;
      color: #999;
    }

    .loading,
    .error-banner {
      padding: 16px;
      border-radius: 8px;
      text-align: center;
      margin-bottom: 20px;
    }

    .loading {
      background: #f0f0f0;
      color: #666;
    }

    .error-banner {
      background: #fee;
      color: #c33;
      border: 1px solid #fcc;
    }

    .table-container {
      background: #fff;
      border-radius: 8px;
      border: 1px solid rgba(0,0,0,.08);
      overflow: hidden;
      margin-bottom: 20px;
    }

    .table {
      display: flex;
      flex-direction: column;
    }

    .trow {
      display: grid;
      grid-template-columns: 50px 150px 200px 80px 1fr;
      gap: 12px;
      padding: 12px;
      border-bottom: 1px solid rgba(0,0,0,.08);
      align-items: center;
    }

    .trow:last-child {
      border-bottom: none;
    }

    .thead {
      background: #f9f9f9;
      font-weight: 600;
      color: #666;
      font-size: 13px;
      text-transform: uppercase;
    }

    .trow:hover:not(.thead) {
      background: rgba(0,0,0,.01);
    }

    .col-id { font-weight: 500; }
    .col-nombre { font-weight: 500; }

    .badge {
      display: inline-block;
      padding: 4px 10px;
      border-radius: 12px;
      font-size: 12px;
      font-weight: 500;
      background: #fee;
      color: #c33;
    }

    .badge.active {
      background: #efe;
      color: #333;
    }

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

    .btn-mini:hover {
      background: #e0e0e0;
    }

    .btn-mini.danger:hover {
      background: #fee;
      color: #c33;
    }

    .no-results {
      padding: 48px 20px;
      text-align: center;
      color: #999;
      background: #f9f9f9;
      border-radius: 8px;
    }

    @media (max-width: 1024px) {
      .trow {
        grid-template-columns: 1fr;
      }

      .thead {
        display: none;
      }

      .trow {
        display: block;
        padding: 16px;
        margin-bottom: 12px;
        background: #fff;
        border: 1px solid rgba(0,0,0,.08);
        border-radius: 8px;
      }

      .col-actions {
        justify-content: flex-start;
        flex-wrap: wrap;
      }
    }
  `]
})
export class UsuariosComponent implements OnInit {
  private api = inject(UsuariosService);
  private fb = inject(FormBuilder);
  private notify = inject(NotifyService);
  readonly pagination = inject(PaginationService);

  // Estado de datos
  usuarios = signal<Usuario[]>([]);
  roles = signal<Rol[]>([]);

  // Búsqueda
  searchControl = new FormControl('');
  filtrados = computed(() => {
    const search = this.searchControl.value?.toLowerCase() ?? '';
    if (!search) return this.usuarios();

    return this.usuarios().filter(u =>
      u.nombre.toLowerCase().includes(search) ||
      u.email.toLowerCase().includes(search)
    );
  });

  // Paginación
  paginatedUsuarios = computed(() => {
    const items = this.filtrados();
    const offset = this.pagination.getOffset();
    return items.slice(offset, offset + this.pagination.pageSize());
  });

  totalPages = computed(() =>
    Math.ceil(this.filtrados().length / this.pagination.pageSize())
  );

  // Estado UI
  cargando = signal(false);
  error = signal<string | null>(null);

  // Formulario
  mostrarForm = signal(false);
  modoEdicion = signal<boolean>(false);
  usuarioEnEdicion = signal<Usuario | null>(null);
  guardandoUsuario = signal(false);

  // Password
  usuarioPassword = signal<Usuario | null>(null);
  guardandoPassword = signal(false);

  // Roles
  usuarioRoles = signal<Usuario | null>(null);
  rolesAsignados = signal(new Set<number>());
  guardandoRoles = signal(new Set<number>());

  ngOnInit() {
    this.cargarDatos();
    this.setupSearchDebounce();
  }

  private setupSearchDebounce() {
    this.searchControl.valueChanges
      .pipe(
        debounceTime(300),
        distinctUntilChanged()
      )
      .subscribe(() => {
        this.pagination.reset();
      });
  }

  private cargarDatos() {
    this.cargando.set(true);
    this.error.set(null);

    this.api.listar().subscribe({
      next: usuarios => {
        this.usuarios.set(usuarios);
        this.pagination.setTotal(usuarios.length);
        this.cargando.set(false);
      },
      error: err => {
        this.error.set(err?.error?.message ?? 'Error al cargar usuarios');
        this.cargando.set(false);
      }
    });

    this.api.roles().subscribe({
      next: roles => this.roles.set(roles),
      error: () => this.notify.error('Error al cargar roles')
    });
  }

  recargar() {
    this.cargarDatos();
    this.notify.info('Usuarios actualizados');
  }

  // ===== CRUD =====

  crearNuevo() {
    this.modoEdicion.set(false);
    this.usuarioEnEdicion.set(null);
    this.mostrarForm.set(true);
  }

  editarUsuario(usuario: Usuario) {
    this.modoEdicion.set(true);
    this.usuarioEnEdicion.set(usuario);
    this.mostrarForm.set(true);
  }

  guardarUsuario(data: UsuarioFormData) {
    this.guardandoUsuario.set(true);

    if (this.modoEdicion()) {
      const id = this.usuarioEnEdicion()?.id;
      if (!id) return;

      this.api.actualizar(id, data).subscribe({
        next: () => {
          this.notify.success('Usuario actualizado');
          this.mostrarForm.set(false);
          this.cargarDatos();
        },
        error: err => {
          this.notify.error(err?.error?.message ?? 'Error actualizando usuario');
          this.guardandoUsuario.set(false);
        }
      });
    } else {
      this.api.crear(data, data.password || '').subscribe({
        next: () => {
          this.notify.success('Usuario creado');
          this.mostrarForm.set(false);
          this.cargarDatos();
        },
        error: err => {
          this.notify.error(err?.error?.message ?? 'Error creando usuario');
          this.guardandoUsuario.set(false);
        }
      });
    }
  }

  cancelarForm() {
    this.mostrarForm.set(false);
    this.usuarioEnEdicion.set(null);
  }

  async eliminarUsuario(usuario: Usuario) {
    if (!usuario.id) return;

    const ok = await this.notify.confirm(
      `¿Eliminar usuario "${usuario.nombre}"?`,
      { okText: 'Eliminar', cancelText: 'Cancelar', title: 'Eliminar Usuario' }
    );

    if (!ok) return;

    this.api.eliminar(usuario.id).subscribe({
      next: () => {
        this.notify.success('Usuario eliminado');
        this.cargarDatos();
      },
      error: err => {
        this.notify.error(err?.error?.message ?? 'Error eliminando usuario');
      }
    });
  }

  // ===== PASSWORD =====

  abrirPassword(usuario: Usuario) {
    this.usuarioPassword.set(usuario);
  }

  guardarPassword(password: string) {
    const usuario = this.usuarioPassword();
    if (!usuario?.id) return;

    this.guardandoPassword.set(true);

    this.api.actualizarPassword(usuario.id, password).subscribe({
      next: () => {
        this.notify.success('Contraseña actualizada');
        this.cerrarPassword();
      },
      error: err => {
        this.notify.error(err?.error?.message ?? 'Error actualizando contraseña');
        this.guardandoPassword.set(false);
      }
    });
  }

  cerrarPassword() {
    this.usuarioPassword.set(null);
    this.guardandoPassword.set(false);
  }

  // ===== ROLES =====

  abrirRoles(usuario: Usuario) {
    if (!usuario.id) return;

    this.usuarioRoles.set(usuario);

    this.api.rolesIdsDeUsuario(usuario.id).subscribe({
      next: ids => this.rolesAsignados.set(new Set(ids)),
      error: () => {
        this.rolesAsignados.set(new Set());
        this.notify.error('Error cargando roles');
      }
    });
  }

  toggleRol(rol: Rol) {
    const usuario = this.usuarioRoles();
    if (!usuario?.id || !rol.id) return;

    const guardando = new Set(this.guardandoRoles());
    const tieneRol = this.rolesAsignados().has(rol.id);

    guardando.add(rol.id);
    this.guardandoRoles.set(guardando);

    const liberar = () => {
      guardando.delete(rol.id!);
      this.guardandoRoles.set(guardando);
    };

    const asignados = new Set(this.rolesAsignados());

    if (tieneRol) {
      asignados.delete(rol.id);
      this.rolesAsignados.set(asignados);

      this.api.quitarRol(usuario.id, rol.id).subscribe({
        next: () => {
          this.notify.success('Rol removido');
          liberar();
        },
        error: () => {
          asignados.add(rol.id!);
          this.rolesAsignados.set(asignados);
          this.notify.error('Error removiendo rol');
          liberar();
        }
      });
    } else {
      asignados.add(rol.id);
      this.rolesAsignados.set(asignados);

      this.api.asignarRol(usuario.id, rol.id).subscribe({
        next: () => {
          this.notify.success('Rol asignado');
          liberar();
        },
        error: () => {
          asignados.delete(rol.id!);
          this.rolesAsignados.set(asignados);
          this.notify.error('Error asignando rol');
          liberar();
        }
      });
    }
  }

  cerrarRoles() {
    this.usuarioRoles.set(null);
    this.rolesAsignados.set(new Set());
  }

  onPageSizeChange(size: number) {
    this.pagination.setPageSize(size);
  }

  trackById(index: number, usuario: Usuario): number {
    return usuario.id ?? index;
  }
}
