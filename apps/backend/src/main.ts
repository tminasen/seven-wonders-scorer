/**
 * This is not a production server yet!
 * This is only a minimal backend to get started.
 */

import { Logger } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app/app.module';
import { configureApp, resolvePort } from './configure-app';

/**
 * アプリケーションを起動し、初期設定を行います。
 */
async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  configureApp(app);
  const globalPrefix = 'api';

  const port = resolvePort(process.env);
  await app.listen(port);
  Logger.log(
    `🚀 Application is running on: http://localhost:${port}/${globalPrefix}`,
  );
}

bootstrap();
