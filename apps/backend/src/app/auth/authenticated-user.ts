/**
 * ソーシャルログインで認証済みのユーザー
 *
 * メールアドレスではなく Firebase の `uid` で識別する。
 * `uid` はプロバイダとプロバイダ側のユーザー ID の組から決まり、メールアドレスの変更や再利用の影響を受けない。
 */
export interface AuthenticatedUser {
  /** Firebase Authentication のユーザー ID */
  readonly uid: string;
  /** ログインに使ったプロバイダ（例: `google.com`） */
  readonly signInProvider: string;
}
