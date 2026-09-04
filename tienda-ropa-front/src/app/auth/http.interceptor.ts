import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { AuthService } from './auth.service';

/**
 * HTTP Interceptor para agregar token JWT a todas las peticiones
 * 
 * Características:
 * - Extrae token de localStorage (temporal, usar HttpOnly cookies en producción)
 * - Agrega header Authorization: Bearer {token}
 * - Solo en peticiones a /api
 * - Mantiene headers existentes
 * - Soporta HttpOnly cookies (backend añade automáticamente)
 */
export const jwtInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(AuthService);
  
  // Solo agregar token a peticiones de API
  if (req.url.includes('/api')) {
    const token = auth.getToken();
    
    if (token) {
      // Clonar petición y agregar header Authorization
      // Con HttpOnly cookies en backend, esto no sería necesario
      req = req.clone({
        setHeaders: {
          Authorization: `Bearer ${token}`
        }
      });
    }
  }
  
  return next(req);
};

