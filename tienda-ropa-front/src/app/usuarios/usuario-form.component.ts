import { Component, Input, Output, EventEmitter, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { Usuario } from './usuariomodel';
import { strongPasswordValidator } from '../shared/validators';

export interface UsuarioFormData {
  nombre: string;
  email: string;
  activo: boolean;
  password?: string;
}

/**
 * Componente: Formulario de Usuario
 * 
 * Responsabilidades:
 * - Mostrar formulario para crear o editar usuario
 * - Validar datos ingresados
 * - Emitir eventos cuando se guarda o cancela
 */
@Component({
  selector: 'app-usuario-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="form-container">
      <h3>{{ modoEdicion ? 'Editar Usuario' : 'Nuevo Usuario' }}</h3>
      
      <form [formGroup]="form" (ngSubmit)="guardar()">
        <!-- Campo: Nombre -->
        <div class="form-group">
          <label for="nombre">Nombre *</label>
          <input
            id="nombre"
            type="text"
            formControlName="nombre"
            placeholder="Ej: Juan Pérez"
            [class.error]="isFieldInvalid('nombre')"
          />
          <span class="error-msg" *ngIf="isFieldInvalid('nombre')">
            {{ getErrorMessage('nombre') }}
          </span>
        </div>

        <!-- Campo: Email -->
        <div class="form-group">
          <label for="email">Email *</label>
          <input
            id="email"
            type="email"
            formControlName="email"
            placeholder="Ej: juan@example.com"
            [class.error]="isFieldInvalid('email')"
          />
          <span class="error-msg" *ngIf="isFieldInvalid('email')">
            {{ getErrorMessage('email') }}
          </span>
        </div>

        <!-- Campo: Contraseña (solo crear) -->
        <div class="form-group" *ngIf="!modoEdicion">
          <label for="password">Contraseña *</label>
          <div class="password-input-wrapper">
            <input
              id="password"
              [type]="mostrarPassword ? 'text' : 'password'"
              formControlName="password"
              placeholder="Mínimo 8 caracteres, mayúsculas, números y especiales"
              [class.error]="isFieldInvalid('password')"
            />
            <button
              type="button"
              class="toggle-pwd"
              (click)="mostrarPassword = !mostrarPassword"
              title="{{ mostrarPassword ? 'Ocultar' : 'Mostrar' }} contraseña"
            >
              {{ mostrarPassword ? '👁️' : '👁️‍🗨️' }}
            </button>
          </div>
          <span class="error-msg" *ngIf="isFieldInvalid('password')">
            {{ getErrorMessage('password') }}
          </span>
          <div class="password-requirements" *ngIf="form.get('password')?.value">
            <small>
              <span [class.ok]="hasPasswordRequirement('length')">✓ 8+ caracteres</span>
              <span [class.ok]="hasPasswordRequirement('uppercase')">✓ Mayúscula</span>
              <span [class.ok]="hasPasswordRequirement('lowercase')">✓ Minúscula</span>
              <span [class.ok]="hasPasswordRequirement('number')">✓ Número</span>
              <span [class.ok]="hasPasswordRequirement('special')">✓ Especial (&#64;$!%*?&amp;)</span>
            </small>
          </div>
        </div>

        <!-- Campo: Estado -->
        <div class="form-group checkbox">
          <input
            id="activo"
            type="checkbox"
            formControlName="activo"
          />
          <label for="activo">Usuario activo</label>
        </div>

        <!-- Botones -->
        <div class="form-actions">
          <button type="button" class="btn ghost" (click)="cancelar()">
            Cancelar
          </button>
          <button
            type="submit"
            class="btn primary"
            [disabled]="form.invalid || enviando"
          >
            {{ enviando ? 'Guardando...' : 'Guardar' }}
          </button>
        </div>
      </form>
    </div>
  `,
  styles: [`
    .form-container {
      background: #fff;
      border-radius: 12px;
      padding: 20px;
      border: 1px solid rgba(0,0,0,.08);
      box-shadow: 0 2px 8px rgba(0,0,0,.1);
    }

    h3 {
      margin: 0 0 16px;
      color: #1d1d1d;
      font-size: 18px;
    }

    form {
      display: flex;
      flex-direction: column;
      gap: 16px;
    }

    .form-group {
      display: flex;
      flex-direction: column;
      gap: 6px;
    }

    .form-group.checkbox {
      flex-direction: row;
      align-items: center;
      gap: 8px;
    }

    .form-group.checkbox input {
      width: auto;
    }

    label {
      font-weight: 500;
      color: #1d1d1d;
      font-size: 14px;
    }

    input[type="text"],
    input[type="email"],
    input[type="password"] {
      padding: 10px 12px;
      border: 1px solid rgba(0,0,0,.12);
      border-radius: 8px;
      font-size: 14px;
      font-family: inherit;
      transition: border-color 0.2s;
    }

    input[type="text"]:focus,
    input[type="email"]:focus,
    input[type="password"]:focus {
      outline: none;
      border-color: #8e6cc6;
      box-shadow: 0 0 0 2px rgba(142, 108, 198, 0.1);
    }

    input.error {
      border-color: #ef4444;
    }

    .password-input-wrapper {
      position: relative;
      display: flex;
    }

    .password-input-wrapper input {
      flex: 1;
    }

    .toggle-pwd {
      position: absolute;
      right: 10px;
      top: 50%;
      transform: translateY(-50%);
      background: none;
      border: none;
      cursor: pointer;
      font-size: 16px;
      padding: 4px 8px;
    }

    .error-msg {
      font-size: 12px;
      color: #ef4444;
      display: block;
    }

    .password-requirements {
      background: #f9f7ff;
      border: 1px solid rgba(142, 108, 198, 0.15);
      border-radius: 6px;
      padding: 8px 12px;
      font-size: 12px;
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
    }

    .password-requirements span {
      color: #999;
    }

    .password-requirements span.ok {
      color: #22c55e;
      font-weight: 500;
    }

    .form-actions {
      display: flex;
      gap: 10px;
      justify-content: flex-end;
      margin-top: 8px;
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

    .btn.primary {
      background: #8e6cc6;
      color: #fff;
    }

    .btn.primary:hover:not(:disabled) {
      background: #7b59b6;
      transform: translateY(-1px);
      box-shadow: 0 4px 12px rgba(142, 108, 198, 0.3);
    }

    .btn.primary:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }

    .btn.ghost {
      background: transparent;
      color: #7b59b6;
      border: 1px solid rgba(0,0,0,.12);
    }

    .btn.ghost:hover {
      background: rgba(0,0,0,.02);
    }
  `]
})
export class UsuarioFormComponent {
  @Input() usuario: Usuario | null = null;
  @Input() modoEdicion = false;
  @Input() enviando = false;
  @Output() guardar$ = new EventEmitter<UsuarioFormData>();
  @Output() cancelar$ = new EventEmitter<void>();

  private _fb = inject(FormBuilder);
  mostrarPassword = false;
  form = this._fb.group({
    nombre: ['', [Validators.required, Validators.minLength(2)]],
    email: ['', [Validators.required, Validators.email]],
    activo: [true],
    password: ['']
  });

  ngOnInit() {
    if (this.modoEdicion && this.usuario) {
      this.form.patchValue({
        nombre: this.usuario.nombre,
        email: this.usuario.email,
        activo: this.usuario.activo ?? true
      });
      // En modo edición, password es opcional
      this.form.get('password')?.clearValidators();
    } else {
      // En modo creación, password es obligatorio y debe ser fuerte
      this.form.get('password')?.setValidators([
        Validators.required,
        strongPasswordValidator()
      ]);
    }
    this.form.get('password')?.updateValueAndValidity();
  }

  isFieldInvalid(fieldName: string): boolean {
    const field = this.form.get(fieldName);
    return !!(field && field.invalid && (field.dirty || field.touched));
  }

  getErrorMessage(fieldName: string): string {
    const control = this.form.get(fieldName);
    if (!control?.errors) return '';

    if (control.errors['required']) return `${fieldName} es requerido`;
    if (control.errors['minLength']) return `Mínimo ${control.errors['minLength'].requiredLength} caracteres`;
    if (control.errors['email']) return 'Email inválido';
    if (control.errors['strongPassword']) {
      const reqs = control.errors['strongPassword'].required;
      return `Contraseña débil: ${reqs.join(', ')}`;
    }
    return 'Campo inválido';
  }

  hasPasswordRequirement(req: string): boolean {
    const pwd = this.form.get('password')?.value || '';
    switch (req) {
      case 'length': return pwd.length >= 8;
      case 'uppercase': return /[A-Z]/.test(pwd);
      case 'lowercase': return /[a-z]/.test(pwd);
      case 'number': return /[0-9]/.test(pwd);
      case 'special': return /[@$!%*?&]/.test(pwd);
      default: return false;
    }
  }

  guardar() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const { nombre, email, activo, password } = this.form.value;
    this.guardar$.emit({
      nombre: nombre!,
      email: email!,
      activo: activo ?? true,
      password: password || undefined
    });
  }

  cancelar() {
    this.cancelar$.emit();
  }
}
