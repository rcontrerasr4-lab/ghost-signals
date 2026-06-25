import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth-guard';
import { noAuthGuard } from './core/guards/no-auth-guard';
import { authReadyGuard } from './core/guards/auth-ready-guard';

export const routes: Routes = [
  {
    path: '',
    loadChildren: () => import('./tabs/tabs.routes').then((m) => m.routes),
    canActivate: [authReadyGuard, authGuard]
  },
  {
    path: 'mapa',
    loadComponent: () => import('./mapa/mapa.page').then( m => m.MapaPage)
  },
  {
    path: 'explorar',
    loadComponent: () => import('./explorar/explorar.page').then( m => m.ExplorarPage)
  },
  {
    path: 'avisos',
    loadComponent: () => import('./avisos/avisos.page').then( m => m.AvisosPage)
  },
  {
    path: 'perfil',
    loadComponent: () => import('./perfil/perfil.page').then( m => m.PerfilPage)
  },
  {
    path: 'login',
    loadComponent: () => import('./login/login.page').then( m => m.LoginPage),
    canActivate: [authReadyGuard, noAuthGuard]
  },
  {
    path: 'registro',
    loadComponent: () => import('./registro/registro.page').then( m => m.RegistroPage),
    canActivate: [noAuthGuard]
  },
  {
    path: 'reset-password',
    loadComponent: () => import('./reset-password/reset-password.page').then( m => m.ResetPasswordPage),
    canActivate: [noAuthGuard]
  },
  {
    path: 'signal-detail/:id',
    loadComponent: () => import('./signal-detail/signal-detail.page').then( m => m.SignalDetailPage),
    canActivate: [authGuard],
  },
  {
    path: 'crear-signal',
    loadComponent: () => import('./crear-signal/crear-signal.page').then(m => m.CrearSignalPage),
    canActivate: [authGuard],
  },
  {
    path: '**',
    redirectTo: 'login',
    pathMatch: 'full'
  },
  {
    path: 'crear-signal',
    loadComponent: () => import('./crear-signal/crear-signal.page').then( m => m.CrearSignalPage)
  },
];
