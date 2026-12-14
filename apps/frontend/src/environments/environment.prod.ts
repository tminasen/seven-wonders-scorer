/**
 * 本番環境の設定
 */
export const environment = {
  production: true,
  apiUrl: 'https://api.seven-wonders-scorer.com', // 本番環境のURLに変更する
  /**
   * Firebase の設定（Firebase コンソールの「プロジェクトの設定」→「マイアプリ」のウェブアプリの値）
   *
   * 値は秘密情報ではない（ブラウザに配信される設定値）。
   */
  firebase: {
    apiKey: 'REPLACE_WITH_FIREBASE_API_KEY',
    authDomain: 'REPLACE_WITH_FIREBASE_PROJECT_ID.firebaseapp.com',
    projectId: 'REPLACE_WITH_FIREBASE_PROJECT_ID',
    appId: 'REPLACE_WITH_FIREBASE_APP_ID',
  },
  /** Firebase Auth エミュレータの URL。本番では使わない */
  authEmulatorUrl: null as string | null,
};
