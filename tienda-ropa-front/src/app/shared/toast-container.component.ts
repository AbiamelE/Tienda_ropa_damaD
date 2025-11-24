import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NotifyService } from './notify.service';

@Component({
  selector: 'app-toast-container',
  standalone: true,
  imports: [CommonModule],
  template: `
  <div class="toasts">
    <div class="toast" *ngFor="let t of svc.toasts$ | async"
         [class.success]="t.level==='success'"
         [class.info]="t.level==='info'"
         [class.warn]="t.level==='warn'"
         [class.error]="t.level==='error'"
         (click)="svc.dismiss(t.id)">
      <span class="dot"></span>
      <div class="text">{{t.text}}</div>
    </div>
  </div>
  `,
  styles: [`
  .toasts{ position:fixed; right:18px; top:18px; z-index:1000; display:grid; gap:10px; }
  .toast{
    min-width: 260px; max-width: 420px; padding:10px 12px; border-radius:12px;
    color:#1d1d1d; background:#fff; border:1px solid rgba(0,0,0,.08);
    box-shadow:0 12px 28px rgba(0,0,0,.18); display:flex; gap:8px; cursor:pointer;
  }
  .dot{ width:10px; height:10px; border-radius:50%; margin-top:6px; }
  .success .dot{ background:#22c55e; } .info .dot{ background:#3b82f6; }
  .warn .dot{ background:#f59e0b; }   .error .dot{ background:#ef4444; }
  .success{ border-color:rgba(34,197,94,.25); }
  .info{    border-color:rgba(59,130,246,.25); }
  .warn{    border-color:rgba(245,158,11,.25); }
  .error{   border-color:rgba(239,68,68,.25); }
  `]
})
export class ToastContainerComponent {
  svc = inject(NotifyService);
}