import { Routes } from '@angular/router';
import { adminGuard, authGuard, guestGuard } from './core/guards';
import { Shell } from './layout/shell';

export const routes: Routes = [
  {
    path: 'login',
    canActivate: [guestGuard],
    loadComponent: () => import('./pages/auth/login').then((m) => m.LoginPage),
    title: 'Entrar · Outfy',
  },
  {
    path: 'registro',
    canActivate: [guestGuard],
    loadComponent: () => import('./pages/auth/register').then((m) => m.RegisterPage),
    title: 'Crear cuenta · Outfy',
  },
  {
    path: '',
    component: Shell,
    canActivate: [authGuard],
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'hoy' },
      {
        path: 'hoy',
        loadComponent: () => import('./pages/today/today').then((m) => m.TodayPage),
        title: '¿Qué me pongo hoy? · Outfy',
      },
      {
        path: 'armario',
        loadComponent: () => import('./pages/wardrobe/wardrobe').then((m) => m.WardrobePage),
        title: 'Mi armario · Outfy',
      },
      {
        path: 'armario/nueva',
        loadComponent: () => import('./pages/wardrobe/garment-form').then((m) => m.GarmentFormPage),
        title: 'Nueva prenda · Outfy',
      },
      {
        path: 'armario/:id',
        loadComponent: () => import('./pages/wardrobe/garment-form').then((m) => m.GarmentFormPage),
        title: 'Editar prenda · Outfy',
      },
      {
        path: 'outfits',
        loadComponent: () => import('./pages/outfits/outfits').then((m) => m.OutfitsPage),
        title: 'Mis outfits · Outfy',
      },
      {
        path: 'outfits/generar',
        loadComponent: () => import('./pages/outfits/generator').then((m) => m.GeneratorPage),
        title: 'Generar outfits · Outfy',
      },
      {
        path: 'outfits/nuevo',
        loadComponent: () => import('./pages/outfits/builder').then((m) => m.BuilderPage),
        title: 'Crear outfit · Outfy',
      },
      {
        path: 'outfits/:id',
        loadComponent: () => import('./pages/outfits/builder').then((m) => m.BuilderPage),
        title: 'Editar outfit · Outfy',
      },
      {
        path: 'perfil',
        loadComponent: () => import('./pages/profile/profile').then((m) => m.ProfilePage),
        title: 'Perfil · Outfy',
      },
      {
        path: 'admin',
        canActivate: [adminGuard],
        children: [
          {
            path: '',
            loadComponent: () =>
              import('./pages/admin/dashboard').then((m) => m.AdminDashboardPage),
            title: 'Panel · Outfy',
          },
          {
            path: 'usuarios',
            loadComponent: () => import('./pages/admin/users').then((m) => m.AdminUsersPage),
            title: 'Usuarios · Outfy',
          },
          {
            path: 'actividad',
            loadComponent: () => import('./pages/admin/activity').then((m) => m.AdminActivityPage),
            title: 'Actividad · Outfy',
          },
          {
            path: 'tendencias',
            loadComponent: () => import('./pages/admin/trends').then((m) => m.AdminTrendsPage),
            title: 'Tendencias · Outfy',
          },
        ],
      },
    ],
  },
  { path: '**', redirectTo: '' },
];
