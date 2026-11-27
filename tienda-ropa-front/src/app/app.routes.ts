import { Routes } from '@angular/router';
import { authGuard, roleGuard } from './auth/auth.guard';
import { MainComponent } from './layout/main/main.component';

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
      { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
      { path: 'usuarios',
        canActivate: [roleGuard],
        data: { roles: ['ADMIN'] },
        loadComponent: () =>
          import('./usuarios/usuarios.component').then(m => m.UsuariosComponent)
      },
      { path: 'dashboard',
        loadComponent: () =>
          import('./dashboard/dashboard.component').then(m => m.DashboardComponent)
      },
      { path: 'clientes',
        loadComponent: () =>
          import('./clientes/clientes.component').then(m => m.ClientesComponent)
      },
      { path: 'productos',
        loadComponent: () =>
          import('./productos/productos.component').then(m => m.ProductosComponent)
      },
      { path: 'ventas',
        loadComponent: () =>
          import('./ventas/ventas.component').then(m => m.VentasComponent)
      },
      { path: 'apartados',
        loadComponent: () =>
          import('./apartados/apartados.component').then(m => m.ApartadosComponent)
      },
      { path: 'reportes',
        canActivate: [roleGuard],
        data: { roles: ['ADMIN', 'ADMINISTRATIVO'] },
        loadComponent: () =>
          import('./reportes/reportes.component').then(m => m.ReportesComponent)
      },
    ]
  },
  { path: '**', redirectTo: '' }
];
