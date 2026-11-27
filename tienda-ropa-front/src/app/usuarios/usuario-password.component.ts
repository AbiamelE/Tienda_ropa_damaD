import { Component, Input, Output, EventEmitter, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { Usuario } from './usuariomodel';
import { minimalPasswordValidator } from '../shared/validators';

/**
 * Componente: Cambio de Contraseña
 * 
 * Responsabilidades:
 * - Modal para cambiar contraseña de un usuario
 * - Validar contraseña con requisitos mínimos
 * - Emitir evento cuando se guarda
 */
@Component({
  selector: 'app-usuario-password',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="overlay" *ngIf="usuario">
      <div class="modal">
        <h3>Cambiar Contraseña</h3>
        <p class="usuario-info">Usuario: <strong>{{ usuario.nombre }}</strong></p>

        <form [formGroup]="form" (ngSubmit)="guardar()">
          <div class="form-group">
            <label for="password">Nueva Contraseña *</label>
            <div class="password-input-wrapper">
              <input
                id="password"
                [type]="mostrarPassword ? 'text' : 'password'"
                formControlName="password"
                placeholder="Mínimo 6 caracteres"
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
          </div>

          <div class="form-group">
            <label for="confirmPassword">Confirmar Contraseña *</label>
            <div class="password-input-wrapper">
              <input
                id="confirmPassword"
                [type]="mostrarPassword ? 'text' : 'password'"
                formControlName="confirmPassword"
                placeholder="Repite la contraseña"
                [class.error]="isFieldInvalid('confirmPassword')"
              />
            </div>
            <span class="error-msg" *ngIf="isFieldInvalid('confirmPassword')">
              {{ getErrorMessage('confirmPassword') }}
            </span>
          </div>

          <div class="form-actions">
            <button type="button" class="btn ghost" (click)="cancelar()" [disabled]="enviando">
              Cancelar
            </button>
            <button
              type="submit"
              class="btn primary"
              [disabled]="form.invalid || enviando || passwordsNoMatch()"
            >
              {{ enviando ? 'Guardando...' : 'Cambiar Contraseña' }}
            </button>
          </div>
        </form>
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
      padding: 24px;
      border: 1px solid rgba(0,0,0,.08);
      box-shadow: 0 18px 40px rgba(0,0,0,.25);
    }

    h3 {
      margin: 0 0 8px;
      color: #1d1d1d;
      font-size: 18px;
    }

    .usuario-info {
      margin: 8px 0 20px;
      font-size: 14px;
      color: #666;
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

    label {
      font-weight: 500;
      color: #1d1d1d;
      font-size: 14px;
    }

    input {
      padding: 10px 12px;
      border: 1px solid rgba(0,0,0,.12);
      border-radius: 8px;
      font-size: 14px;
      font-family: inherit;
      transition: border-color 0.2s;
    }

    input:focus {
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

    .btn.ghost:hover:not(:disabled) {
      background: rgba(0,0,0,.02);
    }

    .btn:disabled {
      cursor: not-allowed;
    }
  `]
})
export class UsuarioPasswordComponent {
  @Input() usuario: Usuario | null = null;
  @Input() enviando = false;
  @Output() guardar$ = new EventEmitter<string>();
  @Output() cancelar$ = new EventEmitter<void>();

  private _fb = inject(FormBuilder);
  mostrarPassword = false;
  form = this._fb.group({
    password: ['', [Validators.required, minimalPasswordValidator()]],
    confirmPassword: ['', Validators.required]
  });

  isFieldInvalid(fieldName: string): boolean {
    const field = this.form.get(fieldName);
    return !!(field && field.invalid && (field.dirty || field.touched));
  }

  getErrorMessage(fieldName: string): string {
    const control = this.form.get(fieldName);
    if (!control?.errors) return '';

    if (control.errors['required']) return 'Campo requerido';
    if (control.errors['minLength']) return `Mínimo ${control.errors['minLength'].requiredLength} caracteres`;
    if (control.errors['minimalPassword']) {
      return control.errors['minimalPassword'].required || 'Contraseña débil';
    }
    return 'Campo inválido';
  }

  passwordsNoMatch(): boolean {
    const pwd = this.form.get('password')?.value;
    const confirm = this.form.get('confirmPassword')?.value;
    return !!pwd && !!confirm && pwd !== confirm;
  }

  guardar() {
    if (this.form.invalid || this.passwordsNoMatch()) {
      this.form.markAllAsTouched();
      return;
    }

    const password = this.form.get('password')?.value || '';
    this.guardar$.emit(password);
  }

  cancelar() {
    this.cancelar$.emit();
  }
}
