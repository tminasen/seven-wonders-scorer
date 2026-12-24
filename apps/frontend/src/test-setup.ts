import { setupZoneTestEnv } from 'jest-preset-angular/setup-env/zone';

setupZoneTestEnv({
  errorOnUnknownElements: true,
  errorOnUnknownProperties: true,
});

// テストでは Firebase に接続しない（FirebaseAuthClient を偽物に差し替える）
jest.mock('./app/auth/firebase-auth.client', () => ({
  FirebaseAuthClient: jest.requireActual(
    './app/auth/testing/fake-firebase-auth.client',
  ).FakeFirebaseAuthClient,
}));
