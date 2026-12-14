import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from './auth.service';

/**
 * ログインしていなければログイン画面（`/sign-in`）に戻すガード
 */
export const authGuard: CanActivateFn = async () => {
  const authService = inject(AuthService);
  const router = inject(Router);

  await authService.waitUntilReady();
  return authService.isSignedIn() ? true : router.createUrlTree(['/sign-in']);
};

/**
 * ログイン済みならルーム入力画面（`/login`）に進めるガード
 *
 * ログイン画面に直接来たときに、もう一度ログインさせないためのもの。
 */
export const guestGuard: CanActivateFn = async () => {
  const authService = inject(AuthService);
  const router = inject(Router);

  await authService.waitUntilReady();
  return authService.isSignedIn() ? router.createUrlTree(['/login']) : true;
};
