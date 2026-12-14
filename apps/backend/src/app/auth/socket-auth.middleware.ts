import { Logger } from '@nestjs/common';
import { Socket } from 'socket.io';
import { AuthenticatedUser } from './authenticated-user';
import { IdTokenVerifier } from './id-token-verifier';

/** 認証に失敗したときにクライアントへ返すエラーメッセージ（理由の詳細は返さない） */
export const UNAUTHORIZED_MESSAGE = 'unauthorized';

/**
 * ID トークンの最大長
 *
 * Firebase の ID トークンは通常 1〜2KB。極端に長い値は検証に回さずに拒否する。
 */
const MAX_ID_TOKEN_LENGTH = 4096;

/**
 * 認証済みソケットに持たせるデータ
 */
export interface AuthenticatedSocketData {
  user?: AuthenticatedUser;
}

/**
 * Socket.IO のミドルウェア関数の型
 */
export type SocketMiddleware = (
  socket: Socket,
  next: (err?: Error) => void,
) => void;

/**
 * 接続時に ID トークンを検証する Socket.IO ミドルウェアを作ります。
 *
 * - トークンはハンドシェイクの `auth.token` から読む（クエリ文字列には載せない）
 * - 検証に成功したら `socket.data.user` に認証済みユーザーを入れる
 * - 失敗したら `unauthorized` で接続を拒否する。ログにトークンやユーザーの情報は出さない
 *
 * @param verifier - ID トークンの検証器
 * @param logger - ログ出力先
 * @returns Socket.IO ミドルウェア
 */
export function createSocketAuthMiddleware(
  verifier: IdTokenVerifier,
  logger: Logger = new Logger('SocketAuth'),
): SocketMiddleware {
  return (socket, next) => {
    const token: unknown = socket.handshake.auth?.['token'];
    if (
      typeof token !== 'string' ||
      token.length === 0 ||
      token.length > MAX_ID_TOKEN_LENGTH
    ) {
      next(new Error(UNAUTHORIZED_MESSAGE));
      return;
    }

    verifier.verify(token).then(
      (user) => {
        (socket.data as AuthenticatedSocketData).user = user;
        next();
      },
      () => {
        logger.warn('Rejected a connection with an invalid ID token');
        next(new Error(UNAUTHORIZED_MESSAGE));
      },
    );
  };
}
