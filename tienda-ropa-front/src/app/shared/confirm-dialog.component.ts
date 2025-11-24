import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NotifyService } from './notify.service';

@Component({
  selector: 'app-confirm-dialog',
  standalone: true,
  imports: [CommonModule],
  template: `
  <div class="overlay" *ngIf="(svc.confirmReq$ | async)?.data as box">
    <div class="card" role="dialog" aria-modal="true">
      <h3>{{box.title}}</h3>
      <p class="msg">{{box.message}}</p>
      <div class="actions">
        <button class="btn ghost" (click)="svc.resolveConfirm(false)">{{box.cancelText}}</button>
        <button class="btn" (click)="svc.resolveConfirm(true)">{{box.okText}}</button>
      </div>
    </div>
  </div>
  `,
  styles: [`
  .overlay{ position:fixed; inset:0; background:rgba(0,0,0,.35); display:grid; place-items:center; z-index:999; }
  .card{ width:min(480px,92vw); background:#fff; border-radius:14px; padding:16px; border:1px solid rgba(0,0,0,.08);
         box-shadow:0 18px 40px rgba(0,0,0,.25); }
  h3{ margin:0 0 8px; }
  .msg{ margin:8px 0 16px; }
  .actions{ display:flex; justify-content:flex-end; gap:10px; }
  .btn{ background:#8e6cc6; color:#fff; padding:8px 12px; border-radius:10px; border:0; cursor:pointer; }
  .btn.ghost{ background:transparent; color:#7b59b6; border:1px solid rgba(0,0,0,.12); }
  `]
})
export class ConfirmDialogComponent {
  svc = inject(NotifyService);
}