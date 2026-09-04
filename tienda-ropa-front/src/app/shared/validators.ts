import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

/**
 * Validador personalizado: Contraseña Fuerte
 * 
 * Requiere:
 * - Mínimo 8 caracteres
 * - Al menos una mayúscula
 * - Al menos una minúscula
 * - Al menos un número
 * - Al menos un carácter especial (@$!%*?&)
 * 
 * Retorna:
 * - null si es válida
 * - { strongPassword: { required: string[] } } si no cumple requisitos
 */
export function strongPasswordValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const value = control.value;

    // Si está vacío, dejar que otros validadores lo manejen
    if (!value) {
      return null;
    }

    const errors: string[] = [];

    // Validar longitud mínima
    if (value.length < 8) {
      errors.push('Mínimo 8 caracteres');
    }

    // Validar mayúscula
    if (!/[A-Z]/.test(value)) {
      errors.push('Al menos una mayúscula (A-Z)');
    }

    // Validar minúscula
    if (!/[a-z]/.test(value)) {
      errors.push('Al menos una minúscula (a-z)');
    }

    // Validar número
    if (!/[0-9]/.test(value)) {
      errors.push('Al menos un número (0-9)');
    }

    // Validar carácter especial
    if (!/[@$!%*?&]/.test(value)) {
      errors.push('Al menos un carácter especial (@$!%*?&)');
    }

    // Retornar null si no hay errores, o objeto con detalles
    return errors.length > 0 ? { strongPassword: { required: errors } } : null;
  };
}

/**
 * Validador: Email Único (async)
 * Para usar con validadores async en AbstractControl
 * Requiere: Implementación en el backend para verificar email
 */
export function uniqueEmailValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    // Este es un placeholder. En producción, usar AsyncValidator
    // con llamada a backend para verificar unicidad
    // Ejemplo:
    // return timer(500).pipe(
    //   switchMap(() => this.userService.checkEmail(control.value)),
    //   map(exists => exists ? { emailExists: true } : null),
    //   first()
    // );
    return null;
  };
}

/**
 * Validador: Contraseña mínima (para cambios de contraseña)
 * Menos estricta que strongPasswordValidator
 * 
 * Requiere:
 * - Mínimo 6 caracteres
 * - Al menos una mayúscula o número
 */
export function minimalPasswordValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const value = control.value;

    if (!value) {
      return null;
    }

    if (value.length < 6) {
      return { minimalPassword: { required: 'Mínimo 6 caracteres' } };
    }

    const hasUpperOrNumber = /[A-Z0-9]/.test(value);
    if (!hasUpperOrNumber) {
      return { minimalPassword: { required: 'Incluye mayúscula o número' } };
    }

    return null;
  };
}
