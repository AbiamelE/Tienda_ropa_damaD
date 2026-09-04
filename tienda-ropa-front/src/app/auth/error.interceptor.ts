import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { NotifyService } from '../shared/notify.service';
import { AuthService } from './auth.service';

/**
 * HTTP Error Interceptor para manejo global de errores
 * 
 * Características:
 * - Maneja errores 401 (Unauthorized) → Redirige a login
 * - Maneja errores 403 (Forbidden) → Muestra alerta
 * - Maneja errores 404 (Not Found) → Muestra alerta
 * - Maneja errores 500 (Server Error) → Muestra alerta
 * - Otros errores → Muestra toast con mensaje personalizado
 * - Log en consola para debugging
 */
export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const router = inject(Router);
  const notify = inject(NotifyService);
  const auth = inject(AuthService);

  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      let mensajeError = 'Error en la solicitud';

      // Logs en consola para debugging
      console.error('HTTP Error:', {
        status: error.status,
        statusText: error.statusText,
        url: error.url,
        message: error.message,
        error: error.error
      });

      // Obtener mensaje personalizado del backend
      const mensajeBackend = error.error?.message || error.error?.error;

      // Manejo según código de error
      switch (error.status) {
        case 401: // Unauthorized - Token expirado o inválido
          mensajeError = 'Sesión expirada. Por favor, inicia sesión nuevamente.';
          auth.logout();
          router.navigate(['/login']);
          break;

        case 403: // Forbidden - No tiene permisos
          mensajeError = mensajeBackend || 'No tienes permisos para realizar esta acción.';
          notify.error(mensajeError);
          break;

        case 404: // Not Found
          mensajeError = 'El recurso solicitado no fue encontrado.';
          notify.warn(mensajeError);
          break;

        case 409: // Conflict - Recurso duplicado, etc
          mensajeError = mensajeBackend || 'Conflicto: Verifica los datos ingresados.';
          notify.warn(mensajeError);
          break;

        case 422: // Validation Error
          mensajeError = mensajeBackend || 'Datos inválidos. Verifica los campos.';
          notify.warn(mensajeError);
          break;

        case 500: // Internal Server Error
          mensajeError = 'Error interno del servidor. Intenta más tarde.';
          notify.error(mensajeError);
          break;

        case 503: // Service Unavailable
          mensajeError = 'Servicio no disponible. Intenta más tarde.';
          notify.error(mensajeError);
          break;

        default:
          // Otros errores HTTP
          if (error.status >= 400) {
            mensajeError = mensajeBackend || `Error ${error.status}: ${error.statusText}`;
            notify.error(mensajeError);
          }
      }

      // Propagar el error para que el componente pueda manejar si es necesario
      return throwError(() => error);
    })
  );
};
