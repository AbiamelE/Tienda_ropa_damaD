import { Component } from '@angular/core';
import { Router, RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';
import { NgIf, NgClass } from '@angular/common';
import { AuthService } from '../../auth/auth.service';
import { ToastContainerComponent } from '../../shared/toast-container.component';
import { ConfirmDialogComponent } from '../../shared/confirm-dialog.component';

@Component({
  
  selector: 'app-main',
  standalone: true,
    imports: [
    RouterOutlet, RouterLink, RouterLinkActive, NgIf, NgClass,
    ToastContainerComponent, ConfirmDialogComponent
  ],
  templateUrl: './main.component.html',
  styleUrls: ['./main.component.scss']
})
export class MainComponent {
  constructor(public auth: AuthService, private router: Router) {}

  collapsed = false;
  toggleSidebar() { this.collapsed = !this.collapsed; }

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