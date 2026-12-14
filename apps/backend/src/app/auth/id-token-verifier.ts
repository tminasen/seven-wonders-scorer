import { AuthenticatedUser } from './authenticated-user';

/**
 * ID トークンを検証し、認証済みユーザーを返す
 *
 * Nest の DI トークンを兼ねる。テストではこのクラスを差し替える。
 */
export abstract class IdTokenVerifier {
  /**
   * ID トークンを検証します。
   *
   * @param idToken - クライアントから受け取った ID トークン
   * @returns 認証済みユーザー
   * @throws トークンが不正・期限切れ、または許可していないプロバイダの場合
   */
  abstract verify(idToken: string): Promise<AuthenticatedUser>;
}
