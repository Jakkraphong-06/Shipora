
import { Routes } from '@angular/router';

import { authGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./features/home/home').then((m) => m.Home),
  },
  {
    path: 'login',
    loadComponent: () =>
      import('./features/auth/login/login').then((m) => m.Login),
  },
  {
    path: 'register',
    loadComponent: () =>
      import('./features/auth/register/register').then((m) => m.Register),
  },
  {
    path: 'seller/dashboard',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./features/seller/dashboard/dashboard').then(
        (m) => m.Dashboard,
      ),
  },
  {
    path: 'seller/orders',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./features/seller/orders/orders').then((m) => m.Orders),
  },
  {
    path: 'seller/customers',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./features/seller/customers/customers').then(
        (m) => m.Customers,
      ),
  },
  {
    path: 'seller/shipments',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./features/seller/shipments/shipments').then(
        (m) => m.Shipments,
      ),
  },
  {
    path: 'seller/shop-settings',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./features/seller/shop-profile/shop-profile').then(
        (m) => m.ShopProfile,
      ),
  },
  {
    path: 'seller/create-shop',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./features/seller/create-shop/create-shop').then(
        (m) => m.CreateShop,
      ),
  },
  {
    path: '**',
    redirectTo: '',
  },
];
