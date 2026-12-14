/**
 * ログイン中のユーザー
 *
 * 画面表示に使う最小限の情報だけを持つ。メールアドレスやアクセストークンは持たない。
 */
export interface AuthUser {
  /** Firebase Authentication のユーザー ID */
  readonly uid: string;
  /** 表示名（Google アカウントの名前）。取得できない場合は null */
  readonly displayName: string | null;
}

/**
 * ログイン操作の結果
 *
 * - `success`: ログインできた
 * - `cancelled`: ユーザーがポップアップを閉じた
 * - `popup-blocked`: ブラウザがポップアップをブロックした
 * - `failed`: そのほかの失敗
 */
export type SignInResult = 'success' | 'cancelled' | 'popup-blocked' | 'failed';
