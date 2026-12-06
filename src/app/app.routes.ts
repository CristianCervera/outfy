import { Routes } from '@angular/router';
import { adminGuard, authGuard, guestGuard } from './core/guards';
import { Shell } from './layout/shell';

export const routes: Routes = [
  {
    path: 'login',
    canActivate: [guestGuard],
    loadComponent: () => import('./pages/auth/login').then((m) => m.LoginPage),
    title: 'titles.login',
  },
  {
    path: 'registro',
    canActivate: [guestGuard],
    loadComponent: () => import('./pages/auth/register').then((m) => m.RegisterPage),
    title: 'titles.register',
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
        title: 'titles.today',
      },
      {
        path: 'armario',
        loadComponent: () => import('./pages/wardrobe/wardrobe').then((m) => m.WardrobePage),
        title: 'titles.wardrobe',
      },
      {
        path: 'armario/nueva',
        loadComponent: () => import('./pages/wardrobe/garment-form').then((m) => m.GarmentFormPage),
        title: 'titles.newGarment',
      },
      {
        path: 'armario/:id',
        loadComponent: () =>
          import('./pages/wardrobe/garment-detail').then((m) => m.GarmentDetailPage),
        title: 'titles.garment',
      },
      {
        path: 'armario/:id/editar',
        loadComponent: () => import('./pages/wardrobe/garment-form').then((m) => m.GarmentFormPage),
        title: 'titles.editGarment',
      },
      {
        path: 'outfits',
        loadComponent: () => import('./pages/outfits/outfits').then((m) => m.OutfitsPage),
        title: 'titles.outfits',
      },
      {
        path: 'outfits/generar',
        loadComponent: () => import('./pages/outfits/generator').then((m) => m.GeneratorPage),
        title: 'titles.generate',
      },
      {
        path: 'outfits/nuevo',
        loadComponent: () => import('./pages/outfits/builder').then((m) => m.BuilderPage),
        title: 'titles.newOutfit',
      },
      {
        path: 'outfits/:id',
        loadComponent: () => import('./pages/outfits/builder').then((m) => m.BuilderPage),
        title: 'titles.editOutfit',
      },
      {
        path: 'perfil',
        loadComponent: () => import('./pages/profile/profile').then((m) => m.ProfilePage),
        title: 'titles.profile',
      },
      {
        path: 'admin',
        canActivate: [adminGuard],
        children: [
          {
            path: '',
            loadComponent: () =>
              import('./pages/admin/dashboard').then((m) => m.AdminDashboardPage),
            title: 'titles.dashboard',
          },
          {
            path: 'usuarios',
            loadComponent: () => import('./pages/admin/users').then((m) => m.AdminUsersPage),
            title: 'titles.users',
          },
          {
            path: 'actividad',
            loadComponent: () => import('./pages/admin/activity').then((m) => m.AdminActivityPage),
            title: 'titles.activity',
          },
          {
            path: 'tendencias',
            loadComponent: () => import('./pages/admin/trends').then((m) => m.AdminTrendsPage),
            title: 'titles.trends',
          },
        ],
      },
    ],
  },
  { path: '**', redirectTo: '' },
];
