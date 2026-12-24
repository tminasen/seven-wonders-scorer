import { Logger } from '@nestjs/common';
import { Socket } from 'socket.io';
import { IdTokenVerifier } from './id-token-verifier';
import {
  AuthenticatedSocketData,
  createSocketAuthMiddleware,
  UNAUTHORIZED_MESSAGE,
} from './socket-auth.middleware';

describe('createSocketAuthMiddleware', () => {
  const verify = jest.fn();
  const verifier: IdTokenVerifier = { verify };
  const logger = { warn: jest.fn() } as unknown as Logger;

  const createSocket = (auth: Record<string, unknown>) =>
    ({ handshake: { auth }, data: {} }) as unknown as Socket;

  /** ミドルウェアを実行し、next に渡された値を返す */
  const run = (socket: Socket) =>
    new Promise<Error | undefined>((resolve) => {
      createSocketAuthMiddleware(verifier, logger)(socket, resolve);
    });

  beforeEach(() => {
    verify.mockReset();
    (logger.warn as jest.Mock).mockReset();
  });

  it('should accept a valid token and store the user on the socket', async () => {
    // Given
    verify.mockResolvedValue({ uid: 'uid-1', signInProvider: 'google.com' });
    const socket = createSocket({ token: 'valid-token' });

    // When
    const error = await run(socket);

    // Then
    expect(error).toBeUndefined();
    expect(verify).toHaveBeenCalledWith('valid-token');
    expect((socket.data as AuthenticatedSocketData).user).toEqual({
      uid: 'uid-1',
      signInProvider: 'google.com',
    });
  });

  it('should reject a connection without a token', async () => {
    // Given
    const socket = createSocket({});

    // When
    const error = await run(socket);

    // Then
    expect(error?.message).toBe(UNAUTHORIZED_MESSAGE);
    expect(verify).not.toHaveBeenCalled();
  });

  it.each([
    ['a number', 123],
    ['an empty string', ''],
    ['a too long string', 'a'.repeat(4097)],
  ])(
    'should reject a token that is %s without verifying it',
    async (_, token) => {
      // Given
      const socket = createSocket({ token });

      // When
      const error = await run(socket);

      // Then
      expect(error?.message).toBe(UNAUTHORIZED_MESSAGE);
      expect(verify).not.toHaveBeenCalled();
    },
  );

  it('should reject an invalid token without leaking the reason', async () => {
    // Given
    verify.mockRejectedValue(new Error('auth/argument-error: secret details'));
    const socket = createSocket({ token: 'invalid-token' });

    // When
    const error = await run(socket);

    // Then
    expect(error?.message).toBe(UNAUTHORIZED_MESSAGE);
    expect((socket.data as AuthenticatedSocketData).user).toBeUndefined();
    expect(logger.warn).toHaveBeenCalledWith(
      'Rejected a connection with an invalid ID token',
    );
  });
});
