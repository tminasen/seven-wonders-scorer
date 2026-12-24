import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { AppModule } from './app/app.module';
import { IdTokenVerifier } from './app/auth/id-token-verifier';
import { RoomsService } from './app/rooms/rooms.service';
import { configureApp, resolvePort } from './configure-app';

// firebase-admin/auth は ESM 専用の jose を require するため Jest では読み込めない。
// このテストは認証を扱わないので、モジュールごと差し替える。
jest.mock('firebase-admin/auth', () => ({ getAuth: jest.fn() }));

describe('configure-app', () => {
  describe('resolvePort', () => {
    it('should return the numeric port when PORT is a numeric string', () => {
      // Given
      const env = { PORT: '8080' };

      // When
      const port = resolvePort(env);

      // Then
      expect(port).toBe(8080);
    });

    it('should return 3000 when PORT is not set', () => {
      // Given
      const env = {};

      // When
      const port = resolvePort(env);

      // Then
      expect(port).toBe(3000);
    });

    it('should return 3000 when PORT is an empty string', () => {
      // Given
      const env = { PORT: '' };

      // When
      const port = resolvePort(env);

      // Then
      expect(port).toBe(3000);
    });
  });

  describe('configureApp', () => {
    let app: INestApplication;

    /** `listen` はせず、`AppModule` から Nest アプリケーションを組み立てる。 */
    async function createApp(): Promise<INestApplication> {
      const moduleRef = await Test.createTestingModule({
        imports: [AppModule],
      })
        .overrideProvider(IdTokenVerifier)
        .useValue({ verify: jest.fn() })
        .compile();
      return moduleRef.createNestApplication();
    }

    afterEach(async () => {
      await app.close();
      jest.restoreAllMocks();
    });

    it('should serve GET /api with the hello message when configured', async () => {
      // Given
      app = await createApp();
      configureApp(app);
      await app.init();

      // When
      const res = await request(app.getHttpServer()).get('/api');

      // Then
      expect(res.status).toBe(200);
      expect(res.body).toEqual({ message: 'Hello API' });
    });

    it('should not send the x-powered-by header when configured', async () => {
      // Given
      app = await createApp();
      configureApp(app);
      await app.init();

      // When
      const res = await request(app.getHttpServer()).get('/api');

      // Then
      expect(res.headers['x-powered-by']).toBeUndefined();
    });

    it('should close the app and call onModuleDestroy when SIGTERM is received', async () => {
      // Given
      app = await createApp();
      configureApp(app);
      await app.init();
      const onModuleDestroy = jest.spyOn(
        app.get(RoomsService),
        'onModuleDestroy',
      );
      // Nest はクローズ後に同じシグナルを自プロセスへ送り直すため、スタブにして Jest の終了を防ぐ
      const killed = new Promise<void>((resolve) => {
        jest.spyOn(process, 'kill').mockImplementation(() => {
          resolve();
          return true;
        });
      });
      const timeout = new Promise<void>((resolve) => setTimeout(resolve, 1000));

      // When
      process.emit('SIGTERM');
      await Promise.race([killed, timeout]);

      // Then
      expect(onModuleDestroy).toHaveBeenCalledTimes(1);
    });
  });
});
