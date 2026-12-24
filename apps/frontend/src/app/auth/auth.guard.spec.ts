import { TestBed } from '@angular/core/testing';
import {
  ActivatedRouteSnapshot,
  CanActivateFn,
  Router,
  RouterStateSnapshot,
  UrlTree,
} from '@angular/router';
import { authGuard, guestGuard } from './auth.guard';
import { FirebaseAuthClient } from './firebase-auth.client';
import { FakeFirebaseAuthClient } from './testing/fake-firebase-auth.client';

describe('auth guards', () => {
  let client: FakeFirebaseAuthClient;
  let router: Router;

  const run = (guard: CanActivateFn) =>
    TestBed.runInInjectionContext(() =>
      guard({} as ActivatedRouteSnapshot, {} as RouterStateSnapshot),
    ) as Promise<boolean | UrlTree>;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    client = TestBed.inject(
      FirebaseAuthClient,
    ) as unknown as FakeFirebaseAuthClient;
    router = TestBed.inject(Router);
  });

  describe('authGuard', () => {
    it('未ログインならログイン画面に戻すこと', async () => {
      // Act
      const result = await run(authGuard);

      // Assert
      expect(result).toEqual(router.createUrlTree(['/sign-in']));
    });

    it('ログイン中なら通すこと', async () => {
      // Arrange
      client.setUser({ uid: 'uid-1', displayName: null });

      // Act
      const result = await run(authGuard);

      // Assert
      expect(result).toBe(true);
    });
  });

  describe('guestGuard', () => {
    it('未ログインなら通すこと', async () => {
      // Act
      const result = await run(guestGuard);

      // Assert
      expect(result).toBe(true);
    });

    it('ログイン中ならルーム入力画面に進めること', async () => {
      // Arrange
      client.setUser({ uid: 'uid-1', displayName: null });

      // Act
      const result = await run(guestGuard);

      // Assert
      expect(result).toEqual(router.createUrlTree(['/login']));
    });
  });
});
