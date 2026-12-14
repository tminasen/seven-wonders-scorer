import { Injectable } from '@angular/core';
import { AuthUser, SignInResult } from '../auth-user';

/** テストで使う ID トークン */
export const FAKE_ID_TOKEN = 'fake-id-token';

/**
 * テスト用の FirebaseAuthClient
 *
 * `src/test-setup.ts` で `FirebaseAuthClient` をこのクラスに差し替える。
 * テストから Firebase や Auth エミュレータに接続しないため。
 */
@Injectable({
  providedIn: 'root',
})
export class FakeFirebaseAuthClient {
  /** `signInWithGoogle` が返す結果 */
  public signInResult: SignInResult = 'success';

  /** ログインに成功したときのユーザー */
  public userAfterSignIn: AuthUser = {
    uid: 'fake-uid',
    displayName: 'テストユーザー',
  };

  #user: AuthUser | null = null;
  readonly #listeners = new Set<(user: AuthUser | null) => void>();

  /**
   * ログイン状態を変更し、購読者に通知します。
   *
   * @param user - 新しいログイン状態
   */
  public setUser(user: AuthUser | null): void {
    this.#user = user;
    this.#listeners.forEach((listener) => listener(user));
  }

  public onUserChanged(listener: (user: AuthUser | null) => void): () => void {
    this.#listeners.add(listener);
    return () => this.#listeners.delete(listener);
  }

  public authStateReady(): Promise<void> {
    return Promise.resolve();
  }

  public currentUser(): AuthUser | null {
    return this.#user;
  }

  public async signInWithGoogle(): Promise<SignInResult> {
    if (this.signInResult === 'success') {
      this.setUser(this.userAfterSignIn);
    }
    return this.signInResult;
  }

  public async signOut(): Promise<void> {
    this.setUser(null);
  }

  public async getIdToken(): Promise<string | null> {
    return this.#user ? FAKE_ID_TOKEN : null;
  }
}
