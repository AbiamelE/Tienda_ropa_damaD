import { TestBed, fakeAsync, tick } from '@angular/core/testing';
import { NotifyService, Toast } from './notify.service';

/**
 * Tests Unitarios para NotifyService
 * 
 * Cubre:
 * - Creación de toasts con diferentes niveles
 * - Auto-dismiss de toasts
 * - Dismiss manual
 * - Diálogo de confirmación
 * - Observable de toasts
 */
describe('NotifyService', () => {
  let service: NotifyService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [NotifyService]
    });
    service = TestBed.inject(NotifyService);
  });

  describe('Toast Operations', () => {
    it('debería crear un toast success', (done) => {
      service.toasts$.subscribe(toasts => {
        if (toasts.length > 0) {
          const toast = toasts[0];
          expect(toast.level).toBe('success');
          expect(toast.text).toBe('Operación exitosa');
          expect(toast.timeout).toBeDefined();
          done();
        }
      });

      service.success('Operación exitosa');
    });

    it('debería crear un toast info', (done) => {
      service.toasts$.subscribe(toasts => {
        if (toasts.length > 0) {
          expect(toasts[0].level).toBe('info');
          done();
        }
      });

      service.info('Información');
    });

    it('debería crear un toast warning', (done) => {
      service.toasts$.subscribe(toasts => {
        if (toasts.length > 0) {
          expect(toasts[0].level).toBe('warn');
          done();
        }
      });

      service.warn('Advertencia');
    });

    it('debería crear un toast error', (done) => {
      service.toasts$.subscribe(toasts => {
        if (toasts.length > 0) {
          expect(toasts[0].level).toBe('error');
          done();
        }
      });

      service.error('Error');
    });
  });

  describe('Toast Auto-dismiss', () => {
    it('debería auto-descartar toast después del timeout', fakeAsync(() => {
      let toastCount = 0;
      service.toasts$.subscribe(toasts => {
        toastCount = toasts.length;
      });

      service.success('Mensaje', 500);
      expect(toastCount).toBe(1);

      tick(600);
      expect(toastCount).toBe(0);
    }));

    it('debería respetar timeout personalizado', fakeAsync(() => {
      let toastCount = 0;
      service.toasts$.subscribe(toasts => {
        toastCount = toasts.length;
      });

      service.success('Mensaje', 1000);
      tick(500);
      expect(toastCount).toBe(1);

      tick(600);
      expect(toastCount).toBe(0);
    }));

    it('debería no auto-descartar si timeout es 0', fakeAsync(() => {
      let toastCount = 0;
      service.toasts$.subscribe(toasts => {
        toastCount = toasts.length;
      });

      service.success('Mensaje', 0);
      tick(5000);
      expect(toastCount).toBe(1);
    }));
  });

  describe('Manual Dismiss', () => {
    it('debería remover toast por ID', (done) => {
      let toastId: number;
      service.toasts$.subscribe(toasts => {
        if (toasts.length === 1) {
          toastId = toasts[0].id;
          service.dismiss(toastId);
        } else if (toasts.length === 0) {
          expect(toasts).toEqual([]);
          done();
        }
      });

      service.success('Mensaje', 0); // timeout 0 para no auto-dismiss
    });

    it('debería manejar dismiss de ID inexistente', () => {
      service.dismiss(999);
      // No debería lanzar error
    });
  });

  describe('Confirm Dialog', () => {
    it('debería mostrar diálogo y resolver con true', (done) => {
      const promise = service.confirm('¿Estás seguro?');

      service.confirmReq$.subscribe(req => {
        if (req.data) {
          expect(req.data.message).toBe('¿Estás seguro?');
          expect(req.data.title).toContain('Confirmar');
          req.resolve?.(true);
        }
      });

      promise.then(result => {
        expect(result).toBe(true);
        done();
      });
    });

    it('debería resolver con false cuando se cancela', (done) => {
      const promise = service.confirm('¿Estás seguro?');

      service.confirmReq$.subscribe(req => {
        if (req.data) {
          req.resolve?.(false);
        }
      });

      promise.then(result => {
        expect(result).toBe(false);
        done();
      });
    });

    it('debería aceptar opciones personalizadas', (done) => {
      service.confirm('Mensaje', {
        title: 'Título Custom',
        okText: 'Sí',
        cancelText: 'No'
      });

      service.confirmReq$.subscribe(req => {
        if (req.data) {
          expect(req.data.title).toBe('Título Custom');
          expect(req.data.okText).toBe('Sí');
          expect(req.data.cancelText).toBe('No');
          done();
        }
      });
    });

    it('debería cerrar diálogo después de resolver', (done) => {
      const promise = service.confirm('¿Continuar?');

      service.confirmReq$.subscribe(req => {
        if (req.data) {
          req.resolve?.(true);
        } else {
          expect(req.data).toBeNull();
          done();
        }
      });

      promise.then(() => {
        service.resolveConfirm(true);
      });
    });
  });

  describe('Multiple Toasts', () => {
    it('debería mantener múltiples toasts en la lista', (done) => {
      let finalToastCount = 0;
      service.toasts$.subscribe(toasts => {
        finalToastCount = toasts.length;
      });

      service.success('Éxito');
      service.info('Info');
      service.error('Error');

      setTimeout(() => {
        expect(finalToastCount).toBe(3);
        done();
      }, 100);
    });

    it('debería manejar secuencial dismiss de múltiples toasts', (done) => {
      let toasts: Toast[] = [];
      service.toasts$.subscribe(t => {
        toasts = t;
      });

      service.success('1', 0);
      service.success('2', 0);
      service.success('3', 0);

      setTimeout(() => {
        expect(toasts.length).toBe(3);
        service.dismiss(toasts[0].id);
        expect(toasts.length).toBe(2);
        service.dismiss(toasts[1].id);
        expect(toasts.length).toBe(1);
        done();
      }, 100);
    });
  });
});
