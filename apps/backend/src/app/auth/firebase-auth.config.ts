/**
 * ログインに使ってよいプロバイダ
 *
 * Firebase のコンソールでほかのプロバイダ（匿名・メールアドレスなど）を誤って有効にしても、
 * サーバーでは受け付けないようにする。
 */
export const ALLOWED_SIGN_IN_PROVIDERS: ReadonlySet<string> = new Set([
  'google.com',
]);

/**
 * Firebase Authentication の設定
 */
export interface FirebaseAuthConfig {
  /** ID トークンの `aud` と照合する Firebase プロジェクト ID */
  readonly projectId: string;
}

/**
 * 環境変数から Firebase Authentication の設定を作ります。
 *
 * - プロジェクト ID は `FIREBASE_PROJECT_ID`、なければ `GOOGLE_CLOUD_PROJECT` から読む
 * - 本番（`NODE_ENV=production`）で `FIREBASE_AUTH_EMULATOR_HOST` が設定されていたら起動を止める。
 *   この変数があると Admin SDK は署名のないエミュレータ用トークンを受け付けてしまうため。
 *
 * @param env - 環境変数（通常は `process.env`）
 * @returns Firebase Authentication の設定
 * @throws 設定が足りない、または危険な設定の場合
 */
export function resolveFirebaseAuthConfig(
  env: NodeJS.ProcessEnv,
): FirebaseAuthConfig {
  if (env.NODE_ENV === 'production' && env.FIREBASE_AUTH_EMULATOR_HOST) {
    throw new Error(
      'FIREBASE_AUTH_EMULATOR_HOST must not be set in production',
    );
  }

  const projectId = env.FIREBASE_PROJECT_ID || env.GOOGLE_CLOUD_PROJECT;
  if (!projectId) {
    throw new Error(
      'FIREBASE_PROJECT_ID (or GOOGLE_CLOUD_PROJECT) must be set to verify ID tokens',
    );
  }

  return { projectId };
}
