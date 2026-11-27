import { Injectable, signal, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';

export interface LoginResponse {
  id: number;
  nombre: string;
  email: string;
  token: string;
  roles?: string[];
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);

  private _user = signal<LoginResponse | null>(null);
  user = this._user.asReadonly();

  constructor() {
    this.restore();
  }

  async loginById(idUsuario: number, password: string) {
    const res = await firstValueFrom(
      this.http.post<LoginResponse>('/api/auth/login', { idUsuario, password })
    );

    this._user.set(res);
    localStorage.setItem('user', JSON.stringify(res));
    localStorage.setItem('token', res.token);

    return res;
  }

  logout() {
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    this._user.set(null);
  }

  restore() {
    const saved = localStorage.getItem('user');
    if (saved) {
      try {
        const user = JSON.parse(saved) as LoginResponse;
        // Los tokens anteriores al control por roles no contienen permisos válidos.
        if (!Array.isArray(user.roles)) {
          this.logout();
          return;
        }
        this._user.set(user);
      } catch {
        this._user.set(null);
      }
    }
  }

  get isLogged(): boolean {
    return !!this._user();
  }

  getToken(): string | null {
    return localStorage.getItem('token');
  }

  hasRole(role: string): boolean {
    return (this._user()?.roles ?? []).some(r => r.toUpperCase() === role.toUpperCase());
  }
}
