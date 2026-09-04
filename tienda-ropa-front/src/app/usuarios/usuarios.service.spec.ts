import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { UsuariosService } from './usuarios.service';
import { Usuario, Rol } from './usuariomodel';

/**
 * Tests Unitarios para UsuariosService
 * 
 * Cubre:
 * - CRUD de Usuarios (listar, crear, actualizar, eliminar)
 * - Gestión de Roles (listar, crear, asignar, remover)
 * - Cambio de contraseña
 * - Helpers para roles
 */
describe('UsuariosService', () => {
  let service: UsuariosService;
  let httpMock: HttpTestingController;

  const mockUser: Usuario = {
    id: 1,
    nombre: 'Juan Pérez',
    email: 'juan@example.com',
    activo: true
  };

  const mockRol: Rol = {
    id: 1,
    nombre: 'Admin'
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [UsuariosService]
    });

    service = TestBed.inject(UsuariosService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  describe('CRUD Usuarios', () => {
    it('debería listar usuarios', () => {
      const mockUsers = [mockUser];

      service.listar().subscribe(usuarios => {
        expect(usuarios.length).toBe(1);
        expect(usuarios[0]).toEqual(mockUser);
      });

      const req = httpMock.expectOne('/api/usuarios');
      expect(req.request.method).toBe('GET');
      req.flush(mockUsers);
    });

    it('debería crear usuario', () => {
      const nuevoUsuario = { nombre: 'María', email: 'maria@example.com', activo: true };
      const password = 'SecureP@ss123';

      service.crear(nuevoUsuario, password).subscribe(usuario => {
        expect(usuario).toEqual(mockUser);
      });

      const req = httpMock.expectOne(request => 
        request.url === '/api/usuarios' && request.params.get('password') === password
      );
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual(nuevoUsuario);
      req.flush(mockUser);
    });

    it('debería actualizar usuario', () => {
      const usuarioActualizado = { nombre: 'Juan Pablo', email: 'juanpablo@example.com' };

      service.actualizar(1, usuarioActualizado).subscribe(usuario => {
        expect(usuario.nombre).toEqual('Juan Pablo');
      });

      const req = httpMock.expectOne('/api/usuarios/1');
      expect(req.request.method).toBe('PUT');
      expect(req.request.body).toEqual(usuarioActualizado);
      req.flush({ ...mockUser, ...usuarioActualizado });
    });

    it('debería eliminar usuario', () => {
      service.eliminar(1).subscribe(() => {
        expect(true).toBe(true);
      });

      const req = httpMock.expectOne('/api/usuarios/1');
      expect(req.request.method).toBe('DELETE');
      req.flush(null);
    });

    it('debería actualizar password de usuario', () => {
      const newPassword = 'NewSecureP@ss123';

      service.actualizarPassword(1, newPassword).subscribe(() => {
        expect(true).toBe(true);
      });

      const req = httpMock.expectOne(request => 
        request.url === '/api/usuarios/1/password' && 
        request.params.get('password') === newPassword
      );
      expect(req.request.method).toBe('POST');
      req.flush(null);
    });
  });

  describe('Gestión de Roles', () => {
    it('debería listar roles disponibles', () => {
      const mockRoles = [mockRol];

      service.roles().subscribe(roles => {
        expect(roles.length).toBe(1);
        expect(roles[0]).toEqual(mockRol);
      });

      const req = httpMock.expectOne('/api/usuarios/roles');
      expect(req.request.method).toBe('GET');
      req.flush(mockRoles);
    });

    it('debería crear un nuevo rol', () => {
      const nuevoRol = { nombre: 'Moderador' };

      service.crearRol(nuevoRol).subscribe(rol => {
        expect(rol.nombre).toEqual('Moderador');
      });

      const req = httpMock.expectOne('/api/usuarios/roles');
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual(nuevoRol);
      req.flush({ id: 2, nombre: 'Moderador' });
    });

    it('debería obtener roles de un usuario', () => {
      const mockRoles = [
        { id: 1, usuario: { id: 1 }, rol: mockRol }
      ];

      service.rolesDeUsuario(1).subscribe(roles => {
        expect(roles.length).toBe(1);
      });

      const req = httpMock.expectOne('/api/usuarios/1/roles');
      expect(req.request.method).toBe('GET');
      req.flush(mockRoles);
    });

    it('debería asignar rol a usuario', () => {
      service.asignarRol(1, 1).subscribe(() => {
        expect(true).toBe(true);
      });

      const req = httpMock.expectOne('/api/usuarios/1/roles/1');
      expect(req.request.method).toBe('POST');
      req.flush(null);
    });

    it('debería remover rol de usuario', () => {
      service.quitarRol(1, 1).subscribe(() => {
        expect(true).toBe(true);
      });

      const req = httpMock.expectOne('/api/usuarios/1/roles/1');
      expect(req.request.method).toBe('DELETE');
      req.flush(null);
    });
  });

  describe('Helpers', () => {
    it('debería obtener IDs de roles de un usuario', () => {
      const mockRoles = [
        { id: 1, usuario: { id: 1 }, rol: { id: 10 } },
        { id: 2, usuario: { id: 1 }, rol: { id: 20 } }
      ];

      service.rolesIdsDeUsuario(1).subscribe(ids => {
        expect(ids).toEqual([10, 20]);
      });

      const req = httpMock.expectOne('/api/usuarios/1/roles');
      expect(req.request.method).toBe('GET');
      req.flush(mockRoles);
    });

    it('debería filtrar IDs válidos de roles', () => {
      const mockRoles = [
        { id: 1, usuario: { id: 1 }, rol: { id: 10 } },
        { id: 2, usuario: { id: 1 }, rol: null } // Rol nulo
      ];

      service.rolesIdsDeUsuario(1).subscribe(ids => {
        expect(ids.length).toBe(1);
        expect(ids[0]).toBe(10);
      });

      const req = httpMock.expectOne('/api/usuarios/1/roles');
      req.flush(mockRoles);
    });
  });
});
