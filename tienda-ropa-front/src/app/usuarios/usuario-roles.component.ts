import { Component, Input, Output, EventEmitter, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Usuario, Rol } from './usuariomodel';
import { NotifyService } from '../shared/notify.service';

/**
 * Componente: Panel de Gestión de Roles
 * 
 * Responsabilidades:
 * - Mostrar modal con panel de roles asignables
 * - Permitir toggle de roles para un usuario
 * - Mostrar estado de guardado
 * - Confirmar antes de remover roles
 */
@Component({
  selector: 'app-usuario-roles',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="overlay" *ngIf="usuario">
      <div class="modal">
        <div class="modal-header">
          <h3>Roles para: <strong>{{ usuario.nombre }}</strong></h3>
          <button class="close-btn" (click)="cerrar()" title="Cerrar">&times;</button>
        </div>

        <div class="roles-list">
          <div *ngIf="roles.length === 0" class="empty">
            No hay roles disponibles
          </div>

          <div *ngFor="let rol of roles" class="role-item" [class.saving]="isSaving(rol.id!)">
            <input
              type="checkbox"
              [id]="'rol-' + rol.id"
              [checked]="asignados.has(rol.id!)"
              (change)="toggleRol(rol)"
              [disabled]="isSaving(rol.id!) || guardando"
            />
            <label [for]="'rol-' + rol.id">
              {{ rol.nombre }}
              <span class="spinner" *ngIf="isSaving(rol.id!)">⟳</span>
            </label>
          </div>
        </div>

        <div class="modal-footer">
          <button class="btn ghost" (click)="cerrar()" [disabled]="guardando">
            Cerrar
          </button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .overlay {
      position: fixed;
      inset: 0;
      background: rgba(0,0,0,.35);
      display: grid;
      place-items: center;
      z-index: 998;
    }

    .modal {
      width: min(480px, 92vw);
      background: #fff;
      border-radius: 14px;
      border: 1px solid rgba(0,0,0,.08);
      box-shadow: 0 18px 40px rgba(0,0,0,.25);
      display: flex;
      flex-direction: column;
      max-height: 70vh;
    }

    .modal-header {
      padding: 20px;
      border-bottom: 1px solid rgba(0,0,0,.08);
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    h3 {
      margin: 0;
      font-size: 18px;
      color: #1d1d1d;
    }

    h3 strong {
      color: #8e6cc6;
    }

    .close-btn {
      background: none;
      border: none;
      font-size: 28px;
      color: #999;
      cursor: pointer;
      padding: 0;
      width: 32px;
      height: 32px;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .close-btn:hover {
      color: #1d1d1d;
    }

    .roles-list {
      padding: 16px 20px;
      flex: 1;
      overflow-y: auto;
      display: flex;
      flex-direction: column;
      gap: 12px;
    }

    .empty {
      text-align: center;
      color: #999;
      padding: 32px 0;
    }

    .role-item {
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 12px;
      border-radius: 8px;
      border: 1px solid rgba(0,0,0,.08);
      transition: all 0.2s;
    }

    .role-item:hover {
      background: rgba(0,0,0,.02);
      border-color: rgba(0,0,0,.12);
    }

    .role-item.saving {
      opacity: 0.6;
    }

    input[type="checkbox"] {
      cursor: pointer;
      width: 18px;
      height: 18px;
      accent-color: #8e6cc6;
    }

    input[type="checkbox"]:disabled {
      cursor: not-allowed;
      opacity: 0.5;
    }

    label {
      display: flex;
      align-items: center;
      gap: 8px;
      cursor: pointer;
      font-weight: 500;
      color: #1d1d1d;
      flex: 1;
    }

    .spinner {
      animation: spin 1s linear infinite;
      display: inline-block;
      font-size: 12px;
    }

    @keyframes spin {
      from { transform: rotate(0deg); }
      to { transform: rotate(360deg); }
    }

    .modal-footer {
      padding: 16px 20px;
      border-top: 1px solid rgba(0,0,0,.08);
      display: flex;
      justify-content: flex-end;
    }

    .btn {
      padding: 10px 16px;
      border-radius: 8px;
      border: none;
      font-size: 14px;
      font-weight: 500;
      cursor: pointer;
      transition: all 0.2s;
    }

    .btn.ghost {
      background: transparent;
      color: #7b59b6;
      border: 1px solid rgba(0,0,0,.12);
    }

    .btn.ghost:hover:not(:disabled) {
      background: rgba(0,0,0,.02);
    }

    .btn:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }
  `]
})
export class UsuarioRolesComponent {
  @Input() usuario: Usuario | null = null;
  @Input() roles: Rol[] = [];
  @Input() asignados = new Set<number>();
  @Input() guardando = false;
  @Input() guardandoIds = new Set<number>();
  @Output() toggle$ = new EventEmitter<Rol>();
  @Output() cerrar$ = new EventEmitter<void>();

  private notify = inject(NotifyService);

  isSaving(rolId: number): boolean {
    return this.guardandoIds.has(rolId);
  }

  async toggleRol(rol: Rol) {
    const rolId = rol.id!;
    const yaAsignado = this.asignados.has(rolId);

    if (yaAsignado) {
      // Pedir confirmación antes de remover
      const confirmar = await this.notify.confirm(
        `¿Deseas remover el rol "${rol.nombre}" de ${this.usuario?.nombre}?`,
        {
          title: 'Remover Rol',
          okText: 'Remover',
          cancelText: 'Cancelar'
        }
      );

      if (!confirmar) return;
    }

    this.toggle$.emit(rol);
  }

  cerrar() {
    this.cerrar$.emit();
  }
}
