import { Routes } from '@angular/router';
import { authGuard } from './auth/auth.guard';
import { MainComponent } from './layout/main/main.component';
import { UsuariosComponent } from './usuarios/usuario.component';

export const routes: Routes = [
  {
    path: 'login',
    loadComponent: () =>
      import('./auth/login/login.component').then(m => m.LoginComponent)
  },
  {
    path: '',
    component: MainComponent,
    canActivate: [authGuard],
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'usuarios' },
      { path: 'usuarios',
        loadComponent: () =>
          import('./usuarios/usuario.component').then(m => m.UsuariosComponent)
      },
      { path: 'dashboard',
        loadComponent: () =>
          import('./dashboard/dashboard.component').then(m => m.DashboardComponent)
      },
    ]
  },
  { path: '**', redirectTo: '' }
];
