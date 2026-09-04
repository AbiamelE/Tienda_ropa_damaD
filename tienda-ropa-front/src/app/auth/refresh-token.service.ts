import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';

/**
 * Servicio para gestionar Refresh Token Rotation
 * 
 * Características:
 * - Auto-refresh de token antes de expirar
 * - Manejo de RefreshTokenExpiredError
 * - Sincronización con backend
 * 
 * Configuración:
 * - Token expira en: 15 minutos (900000ms)
 * - Refresh antes de: 1 minuto (60000ms)
 * - Intervalo de check: 30 segundos
 */
@Injectable({ providedIn: 'root' })
export class RefreshTokenService {
  private http = inject(HttpClient);

  // Configuración de tiempos (en milisegundos)
  private readonly TOKEN_EXPIRY_TIME = 15 * 60 * 1000; // 15 minutos
  private readonly REFRESH_BEFORE_EXPIRY = 1 * 60 * 1000; // 1 minuto antes
  private readonly CHECK_INTERVAL = 30 * 1000; // Cada 30 segundos

  private tokenTimestamp = signal<number | null>(null);
  private refreshInterval: number | null = null;
  private isRefreshing = signal(false);

  /**
   * Inicia el monitoreo de refresh token
   * Se debe llamar después de login exitoso
   */
  startAutoRefresh(): void {
    this.tokenTimestamp.set(Date.now());
    this.setupRefreshInterval();
  }

  /**
   * Detiene el monitoreo
   * Se debe llamar en logout
   */
  stopAutoRefresh(): void {
    if (this.refreshInterval !== null) {
      clearInterval(this.refreshInterval);
      this.refreshInterval = null;
    }
    this.tokenTimestamp.set(null);
  }

  /**
   * Verifica si el token necesita refresh
   */
  needsRefresh(): boolean {
    const timestamp = this.tokenTimestamp();
    if (!timestamp) return false;

    const elapsed = Date.now() - timestamp;
    const timeUntilExpiry = this.TOKEN_EXPIRY_TIME - elapsed;

    return timeUntilExpiry <= this.REFRESH_BEFORE_EXPIRY;
  }

  /**
   * Realiza manual refresh del token
   */
  async refreshToken(): Promise<boolean> {
    if (this.isRefreshing()) {
      return false;
    }

    this.isRefreshing.set(true);

    try {
      const response = await firstValueFrom(
        this.http.post<{ token: string; expiresIn: number }>(
          '/api/auth/refresh-token',
          {}
        )
      );

      // Actualizar timestamp del nuevo token
      this.tokenTimestamp.set(Date.now());

      // Guardar token en localStorage (será automático con HttpOnly cookies)
      if (response.token) {
        localStorage.setItem('token', response.token);
      }

      console.log('Token refrescado exitosamente');
      return true;
    } catch (error) {
      console.error('Error refrescando token:', error);
      // El error interceptor manejará el logout
      return false;
    } finally {
      this.isRefreshing.set(false);
    }
  }

  /**
   * Configura el intervalo automático de refresh
   */
  private setupRefreshInterval(): void {
    if (this.refreshInterval !== null) {
      clearInterval(this.refreshInterval);
    }

    this.refreshInterval = window.setInterval(() => {
      if (this.needsRefresh()) {
        this.refreshToken();
      }
    }, this.CHECK_INTERVAL);
  }

  /**
   * Obtiene tiempo restante del token (en segundos)
   */
  getTimeRemaining(): number {
    const timestamp = this.tokenTimestamp();
    if (!timestamp) return 0;

    const elapsed = Date.now() - timestamp;
    const remaining = this.TOKEN_EXPIRY_TIME - elapsed;

    return Math.max(0, Math.floor(remaining / 1000));
  }

  /**
   * Verifica si está refrescando actualmente
   */
  isRefreshingNow(): boolean {
    return this.isRefreshing();
  }
}
