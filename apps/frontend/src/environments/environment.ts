/**
 * 開発環境の設定
 */
export const environment = {
  production: false,
  apiUrl: 'http://localhost:3000',
  /**
   * Firebase の設定（開発環境は Auth エミュレータを使う）
   *
   * `demo-` で始まるプロジェクト ID はエミュレータ専用で、実在の Firebase プロジェクトは不要。
   * 値は秘密情報ではない（ブラウザに配信される設定値）。
   */
  firebase: {
    apiKey: 'demo-api-key',
    authDomain: 'demo-seven-wonders-scorer.firebaseapp.com',
    projectId: 'demo-seven-wonders-scorer',
    appId: 'demo-app-id',
  },
  /** Firebase Auth エミュレータの URL。null なら本物の Firebase Authentication に接続する */
  authEmulatorUrl: 'http://127.0.0.1:9099' as string | null,
};
