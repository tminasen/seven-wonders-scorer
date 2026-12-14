import { computed, inject, Injectable, signal } from '@angular/core';
import { AuthUser, SignInResult } from './auth-user';
import { FirebaseAuthClient } from './firebase-auth.client';

/**
 * ソーシャルログインの状態と操作を提供するサービス
 */
@Injectable({
  providedIn: 'root',
})
export class AuthService {
  readonly #client = inject(FirebaseAuthClient);
  readonly #user = signal<AuthUser | null>(null);

  /** ログイン中のユーザー。未ログインなら null */
  public readonly user = this.#user.asReadonly();

  /** ログイン中かどうか */
  public readonly isSignedIn = computed(() => this.#user() !== null);

  constructor() {
    this.#client.onUserChanged((user) => this.#user.set(user));
  }

  /**
   * 保存済みのログイン状態の復元が終わるまで待ち、状態を反映します。
   *
   * 画面遷移のガードから呼ぶ。復元前に判定すると、ログイン済みでもログイン画面に戻されるため。
   */
  public async waitUntilReady(): Promise<void> {
    await this.#client.authStateReady();
    this.#user.set(this.#client.currentUser());
  }

  /**
   * Google アカウントでログインします。
   *
   * @returns ログイン操作の結果
   */
  public async signInWithGoogle(): Promise<SignInResult> {
    const result = await this.#client.signInWithGoogle();
    if (result === 'success') {
      this.#user.set(this.#client.currentUser());
    }
    return result;
  }

  /**
   * ログアウトします。
   */
  public async signOut(): Promise<void> {
    await this.#client.signOut();
    this.#user.set(null);
  }

  /**
   * サーバーに送る ID トークンを取得します。
   *
   * @returns ID トークン。未ログインなら null
   */
  public getIdToken(): Promise<string | null> {
    return this.#client.getIdToken();
  }
}
