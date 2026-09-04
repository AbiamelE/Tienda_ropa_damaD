import { Component, OnInit, OnDestroy, inject } from '@angular/core';
import { Router, RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';
import { NgIf, NgFor } from '@angular/common';
import { AuthService } from '../../auth/auth.service';
import { ToastContainerComponent } from '../../shared/toast-container.component';
import { ConfirmDialogComponent } from '../../shared/confirm-dialog.component';
import { NotificacionesService } from '../../notificaciones/notificaciones.service';
import { Notificacion } from '../../notificaciones/notificaciones.model';

@Component({

  selector: 'app-main',
  standalone: true,
    imports: [
    RouterOutlet, RouterLink, RouterLinkActive, NgIf, NgFor,
    ToastContainerComponent, ConfirmDialogComponent
  ],
  templateUrl: './main.component.html',
  styleUrls: ['./main.component.scss']
})
export class MainComponent implements OnInit, OnDestroy {
  constructor(public auth: AuthService, private router: Router) {}

  private notifSvc = inject(NotificacionesService);
  private timer: any;

  collapsed = false;
  toggleSidebar() { this.collapsed = !this.collapsed; }

  notificaciones: Notificacion[] = [];
  notifCount = 0;
  showDropdown = false;

  ngOnInit() {
    this.cargarNotif();
    this.timer = setInterval(() => this.cargarNotif(), 60000);
  }

  ngOnDestroy() {
    if (this.timer) clearInterval(this.timer);
  }

  cargarNotif() {
    this.notifSvc.listar().subscribe(r => {
      this.notificaciones = r;
      this.notifCount = r.length;
    });
  }

  toggleNotif() {
    this.showDropdown = !this.showDropdown;
    if (this.showDropdown) {
      this.cargarNotif();
      setTimeout(() => {
        const close = (e: MouseEvent) => {
          this.showDropdown = false;
          document.removeEventListener('click', close);
        };
        document.addEventListener('click', close);
      }, 0);
    }
  }

  icono(s: string): string {
    switch (s) {
      case 'danger': return '🔴';
      case 'warning': return '⚠️';
      default: return 'ℹ️';
    }
  }

  logout() {
    this.auth.logout();
    this.router.navigate(['/login']);
  }

  ripple(ev: MouseEvent) {
    const el = ev.currentTarget as HTMLElement;
    const rect = el.getBoundingClientRect();
    const x = ev.clientX - rect.left;
    const y = ev.clientY - rect.top;
    el.style.setProperty('--ripple-x', `${x}px`);
    el.style.setProperty('--ripple-y', `${y}px`);
    el.classList.remove('rippling');
    void el.offsetWidth;
    el.classList.add('rippling');
    setTimeout(() => el.classList.remove('rippling'), 550);
  }
}
