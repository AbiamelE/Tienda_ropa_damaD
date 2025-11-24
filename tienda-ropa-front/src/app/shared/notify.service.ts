import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

export type ToastLevel = 'success' | 'info' | 'warn' | 'error';
export interface Toast {
  id: number;
  level: ToastLevel;
  text: string;
  timeout?: number; // ms
}

export interface ConfirmData {
  title?: string;
  message: string;
  okText?: string;
  cancelText?: string;
}

@Injectable({ providedIn: 'root' })
export class NotifyService {
  private _toasts = new BehaviorSubject<Toast[]>([]);
  toasts$ = this._toasts.asObservable();

  private seq = 0;

  // ===== TOASTS =====
  private push(level: ToastLevel, text: string, timeout = 2500) {
    const id = ++this.seq;
    const t: Toast = { id, level, text, timeout };
    const list = [...this._toasts.value, t];
    this._toasts.next(list);
    if (timeout && timeout > 0) {
      setTimeout(() => this.dismiss(id), timeout);
    }
  }
  success(text: string, timeout = 2200) { this.push('success', text, timeout); }
  info(text: string, timeout = 2500)    { this.push('info', text, timeout); }
  warn(text: string, timeout = 3000)    { this.push('warn', text, timeout); }
  error(text: string, timeout = 3500)   { this.push('error', text, timeout); }

  dismiss(id: number) {
    this._toasts.next(this._toasts.value.filter(t => t.id !== id));
  }

  // ===== CONFIRM =====
  private _confirmReq = new BehaviorSubject<{
    data: ConfirmData | null,
    resolve?: (v: boolean) => void
  }>({ data: null });
  confirmReq$ = this._confirmReq.asObservable();

  confirm(message: string, opts: Partial<ConfirmData> = {}): Promise<boolean> {
    return new Promise<boolean>(resolve => {
      this._confirmReq.next({
        data: {
          message,
          title: opts.title ?? 'Confirmar acción',
          okText: opts.okText ?? 'Sí',
          cancelText: opts.cancelText ?? 'Cancelar'
        },
        resolve
      });
    });
  }
  resolveConfirm(v: boolean) {
    const cur = this._confirmReq.value;
    cur.resolve?.(v);
    this._confirmReq.next({ data: null }); // cierra
  }
}
