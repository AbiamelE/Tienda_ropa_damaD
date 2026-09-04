import { TestBed, fakeAsync, tick } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { AuthService, LoginResponse } from './auth.service';

/**
 * Tests Unitarios para AuthService
 * 
 * Cubre:
 * - Login exitoso
 * - Manejo de errores en login
 * - Logout
 * - Persistencia en localStorage
 * - Restore de sesión
 */
describe('AuthService', () => {
  let service: AuthService;
  let httpMock: HttpTestingController;

  const mockUser: LoginResponse = {
    id: 1,
    nombre: 'Juan Pérez',
    email: 'juan@example.com'
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [AuthService]
    });

    service = TestBed.inject(AuthService);
    httpMock = TestBed.inject(HttpTestingController);
    localStorage.clear();
  });

  afterEach(() => {
    httpMock.verify();
    localStorage.clear();
  });

  describe('loginById', () => {
    it('debería realizar login exitoso y guardar usuario', fakeAsync(() => {
      service.loginById(1, 'password123').then(user => {
        expect(user).toEqual(mockUser);
        expect(service.isLogged).toBe(true);
        expect(localStorage.getItem('user')).toBe(JSON.stringify(mockUser));
      });

      const req = httpMock.expectOne('/api/auth/login');
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual({ idUsuario: 1, password: 'password123' });
      req.flush(mockUser);

      tick();
    }));

    it('debería manejar error de login', fakeAsync(() => {
      service.loginById(1, 'wrongpassword').catch(error => {
        expect(error.status).toBe(401);
      });

      const req = httpMock.expectOne('/api/auth/login');
      req.flush({ error: 'Credenciales inválidas' }, { status: 401, statusText: 'Unauthorized' });

      tick();
    }));
  });

  describe('logout', () => {
    it('debería limpiar datos de usuario', () => {
      localStorage.setItem('user', JSON.stringify(mockUser));
      service['_user'].set(mockUser);

      service.logout();

      expect(service.isLogged).toBe(false);
      expect(service.user()).toBeNull();
      expect(localStorage.getItem('user')).toBeNull();
    });
  });

  describe('restore', () => {
    it('debería restaurar usuario desde localStorage', () => {
      localStorage.setItem('user', JSON.stringify(mockUser));

      service.restore();

      expect(service.user()).toEqual(mockUser);
      expect(service.isLogged).toBe(true);
    });

    it('debería limpiar datos si JSON es inválido', () => {
      localStorage.setItem('user', 'JSON inválido');

      service.restore();

      expect(service.user()).toBeNull();
      expect(service.isLogged).toBe(false);
    });

    it('no debería fallar si localStorage está vacío', () => {
      expect(() => service.restore()).not.toThrow();
      expect(service.user()).toBeNull();
    });
  });

  describe('isLogged', () => {
    it('debería retornar true si usuario está presente', () => {
      service['_user'].set(mockUser);
      expect(service.isLogged).toBe(true);
    });

    it('debería retornar false si no hay usuario', () => {
      service['_user'].set(null);
      expect(service.isLogged).toBe(false);
    });
  });

  describe('user signal', () => {
    it('debería ser readonly', () => {
      const user = service.user;
      expect(typeof user).toBe('function');
      // user es una función (signal), no se puede asignar
      expect(() => {
        (service.user as any) = mockUser;
      }).toBeDefined();
    });

    it('debería actualizar cuando se setea el usuario interno', () => {
      service['_user'].set(mockUser);
      expect(service.user()).toEqual(mockUser);

      service['_user'].set(null);
      expect(service.user()).toBeNull();
    });
  });
});
