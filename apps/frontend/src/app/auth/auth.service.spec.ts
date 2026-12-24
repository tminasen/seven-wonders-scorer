import { TestBed } from '@angular/core/testing';
import { AuthService } from './auth.service';
import { FirebaseAuthClient } from './firebase-auth.client';
import {
  FAKE_ID_TOKEN,
  FakeFirebaseAuthClient,
} from './testing/fake-firebase-auth.client';

describe('AuthService', () => {
  let service: AuthService;
  let client: FakeFirebaseAuthClient;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    client = TestBed.inject(
      FirebaseAuthClient,
    ) as unknown as FakeFirebaseAuthClient;
    service = TestBed.inject(AuthService);
  });

  it('未ログインの状態で始まること', () => {
    expect(service.isSignedIn()).toBe(false);
    expect(service.user()).toBeNull();
  });

  it('復元されたログイン状態を waitUntilReady で反映すること', async () => {
    // Arrange
    client.setUser({ uid: 'uid-1', displayName: '太郎' });

    // Act
    await service.waitUntilReady();

    // Assert
    expect(service.isSignedIn()).toBe(true);
    expect(service.user()).toEqual({ uid: 'uid-1', displayName: '太郎' });
  });

  it('Google でログインに成功するとログイン中になること', async () => {
    // Act
    const result = await service.signInWithGoogle();

    // Assert
    expect(result).toBe('success');
    expect(service.isSignedIn()).toBe(true);
  });

  it('ログインをキャンセルしたら未ログインのままであること', async () => {
    // Arrange
    client.signInResult = 'cancelled';

    // Act
    const result = await service.signInWithGoogle();

    // Assert
    expect(result).toBe('cancelled');
    expect(service.isSignedIn()).toBe(false);
  });

  it('ログアウトすると未ログインになること', async () => {
    // Arrange
    await service.signInWithGoogle();

    // Act
    await service.signOut();

    // Assert
    expect(service.isSignedIn()).toBe(false);
  });

  it('ログイン中は ID トークンを、未ログインなら null を返すこと', async () => {
    // Act & Assert
    await expect(service.getIdToken()).resolves.toBeNull();
    await service.signInWithGoogle();
    await expect(service.getIdToken()).resolves.toBe(FAKE_ID_TOKEN);
  });
});
