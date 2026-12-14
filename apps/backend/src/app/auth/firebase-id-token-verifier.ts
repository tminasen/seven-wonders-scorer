import { Injectable } from '@nestjs/common';
import { App, getApps, initializeApp } from 'firebase-admin/app';
import { Auth, getAuth } from 'firebase-admin/auth';
import { AuthenticatedUser } from './authenticated-user';
import { IdTokenVerifier } from './id-token-verifier';
import {
  ALLOWED_SIGN_IN_PROVIDERS,
  resolveFirebaseAuthConfig,
} from './firebase-auth.config';

/** このモジュールで使う Firebase アプリの名前（ほかの用途の初期化と混ざらないようにする） */
const FIREBASE_APP_NAME = 'seven-wonders-auth';

/**
 * Firebase Admin SDK で ID トークンを検証する
 */
@Injectable()
export class FirebaseIdTokenVerifier extends IdTokenVerifier {
  readonly #auth: Auth;

  constructor() {
    super();
    const { projectId } = resolveFirebaseAuthConfig(process.env);
    const app: App =
      getApps().find((candidate) => candidate.name === FIREBASE_APP_NAME) ??
      initializeApp({ projectId }, FIREBASE_APP_NAME);
    this.#auth = getAuth(app);
  }

  /**
   * ID トークンを検証します。
   *
   * 署名・有効期限・発行者（`iss`）・対象（`aud`）の確認は Admin SDK が行う。
   * 失効（revoke）の確認はしない。ID トークンの有効期間は 1 時間で、接続時にだけ使うため。
   *
   * @param idToken - クライアントから受け取った ID トークン
   * @returns 認証済みユーザー
   * @throws トークンが不正・期限切れ、または許可していないプロバイダの場合
   */
  async verify(idToken: string): Promise<AuthenticatedUser> {
    const decoded = await this.#auth.verifyIdToken(idToken);
    const signInProvider = decoded.firebase.sign_in_provider;
    if (!ALLOWED_SIGN_IN_PROVIDERS.has(signInProvider)) {
      throw new Error('Sign-in provider is not allowed');
    }
    return { uid: decoded.uid, signInProvider };
  }
}
