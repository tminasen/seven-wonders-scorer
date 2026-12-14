import { Module } from '@nestjs/common';
import { IdTokenVerifier } from './id-token-verifier';
import { FirebaseIdTokenVerifier } from './firebase-id-token-verifier';

/**
 * ソーシャルログイン（Firebase Authentication）の検証を提供するモジュール
 */
@Module({
  providers: [{ provide: IdTokenVerifier, useClass: FirebaseIdTokenVerifier }],
  exports: [IdTokenVerifier],
})
export class AuthModule {}
