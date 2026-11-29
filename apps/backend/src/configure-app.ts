import { INestApplication } from '@nestjs/common';

/**
 * 環境変数から待ち受けポートを決定します。
 *
 * @param env - 環境変数（通常は `process.env`）
 * @returns 待ち受けポート番号
 */
export function resolvePort(env: NodeJS.ProcessEnv): number {
  return env.PORT ? Number(env.PORT) : 3000;
}

/**
 * アプリケーション共通の設定を適用します。
 *
 * @param app - 設定対象の Nest アプリケーション
 */
export function configureApp(app: INestApplication): void {
  app.setGlobalPrefix('api');

  // セキュリティ強化: 不要なHTTPヘッダの抑止
  app.getHttpAdapter().getInstance().disable('x-powered-by');

  // SIGTERM 受信時に app.close() を実行し、正常終了させる
  app.enableShutdownHooks();
}
