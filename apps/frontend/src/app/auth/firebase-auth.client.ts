import { Injectable } from '@angular/core';
import { FirebaseError, initializeApp } from 'firebase/app';
import {
  Auth,
  connectAuthEmulator,
  getAuth,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  User,
} from 'firebase/auth';
import { environment } from '../../environments/environment';
import { AuthUser, SignInResult } from './auth-user';

/**
 * Firebase JS SDK を包むクライアント
 *
 * Firebase への依存をこのクラスに閉じ込め、ほかのクラスはテストで差し替えられるようにする。
 */
@Injectable({
  providedIn: 'root',
})
export class FirebaseAuthClient {
  readonly #auth: Auth;

  constructor() {
    const app = initializeApp(environment.firebase);
    this.#auth = getAuth(app);
    if (environment.authEmulatorUrl) {
      connectAuthEmulator(this.#auth, environment.authEmulatorUrl, {
        disableWarnings: true,
      });
    }
  }

  /**
   * ログイン状態の変化を購読します。
   *
   * @param listener - ログイン状態が変わるたびに呼ばれる関数
   * @returns 購読を解除する関数
   */
  public onUserChanged(listener: (user: AuthUser | null) => void): () => void {
    return onAuthStateChanged(this.#auth, (user) => listener(toAuthUser(user)));
  }

  /**
   * 保存済みのログイン状態の復元が終わるまで待ちます。
   */
  public authStateReady(): Promise<void> {
    return this.#auth.authStateReady();
  }

  /**
   * 現在ログイン中のユーザーを返します。
   *
   * @returns ログイン中のユーザー。未ログインなら null
   */
  public currentUser(): AuthUser | null {
    return toAuthUser(this.#auth.currentUser);
  }

  /**
   * Google アカウントでログインします（ポップアップ）。
   *
   * 追加のスコープは要求しない（Firebase の既定の openid・email・profile だけ）。
   *
   * @returns ログイン操作の結果
   */
  public async signInWithGoogle(): Promise<SignInResult> {
    try {
      await signInWithPopup(this.#auth, new GoogleAuthProvider());
      return 'success';
    } catch (error) {
      return toSignInResult(error);
    }
  }

  /**
   * ログアウトします。
   */
  public signOut(): Promise<void> {
    return signOut(this.#auth);
  }

  /**
   * サーバーに送る ID トークンを取得します。
   *
   * 期限切れが近い場合は SDK が自動で更新する。
   *
   * @returns ID トークン。未ログインなら null
   */
  public async getIdToken(): Promise<string | null> {
    const user = this.#auth.currentUser;
    return user ? user.getIdToken() : null;
  }
}

/**
 * Firebase のユーザーを画面用のユーザーに変換する
 */
function toAuthUser(user: User | null): AuthUser | null {
  return user ? { uid: user.uid, displayName: user.displayName } : null;
}

/**
 * ポップアップによるログインのエラーを結果に変換する
 */
function toSignInResult(error: unknown): SignInResult {
  if (!(error instanceof FirebaseError)) {
    return 'failed';
  }
  switch (error.code) {
    case 'auth/popup-closed-by-user':
    case 'auth/cancelled-popup-request':
      return 'cancelled';
    case 'auth/popup-blocked':
      return 'popup-blocked';
    default:
      return 'failed';
  }
}
