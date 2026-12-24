import { Module } from '@nestjs/common';
import { RoomsGateway } from './rooms.gateway';
import { RoomsService } from './rooms.service';
import { AuthModule } from '../auth/auth.module';

/**
 * ルーム機能を提供するモジュール
 */
@Module({
  imports: [AuthModule],
  providers: [RoomsGateway, RoomsService],
  exports: [RoomsService],
})
export class RoomsModule {}
