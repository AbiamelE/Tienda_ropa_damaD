import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';

export interface LoginResponse {id: number;nombre: string;email: string;}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private _user = signal<LoginResponse | null>(null);
  user = this._user.asReadonly();

  constructor(private http: HttpClient) {
    this.restore(); // Carga usuario guardado al iniciar
  }

  // ---------- LOGIN ----------
  async loginById(idUsuario: number, password: string) {
    const res = await firstValueFrom(
      this.http.post<LoginResponse>('/api/auth/login', { idUsuario, password })
    );
    this._user.set(res);
    localStorage.setItem('user', JSON.stringify(res));
    return res;
  }

  // ---------- LOGOUT ----------
  logout() {
    localStorage.removeItem('user');
    this._user.set(null);
  }

  // ---------- RESTORE ----------
  restore() {
    const saved = localStorage.getItem('user');
    if (saved) {
      try {
        this._user.set(JSON.parse(saved));
      } catch {
        this._user.set(null);
      }
    }
  }

  // ---------- ESTADO ----------
  get isLogged(): boolean {
    return !!this._user();
  }
}
