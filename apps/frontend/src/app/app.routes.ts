import { Route } from '@angular/router';
import { authGuard, guestGuard } from './auth/auth.guard';

export const appRoutes: Route[] = [
  {
    path: 'sign-in',
    canActivate: [guestGuard],
    loadComponent: () =>
      import('./pages/sign-in/sign-in.component').then(
        (m) => m.SignInComponent,
      ),
  },
  {
    path: 'login',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./pages/login/login.component').then((m) => m.LoginComponent),
  },
  {
    path: 'score',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./pages/score/score.component').then((m) => m.ScoreComponent),
  },
  {
    path: '**',
    redirectTo: 'score',
  },
];
