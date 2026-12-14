import { Component, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../auth/auth.service';
import { SignInResult } from '../../auth/auth-user';

/** ログイン結果ごとに表示するエラーメッセージ（成功・キャンセルは表示しない） */
const ERROR_MESSAGES: Readonly<Partial<Record<SignInResult, string>>> = {
  'popup-blocked':
    'ポップアップがブロックされました。ブラウザの設定でポップアップを許可してから、もう一度お試しください。',
  failed: 'ログインできませんでした。時間をおいてもう一度お試しください。',
};

/**
 * ログイン画面コンポーネント
 * ルーム名とユーザー名を入力する前に、Google アカウントでログインする
 */
@Component({
  selector: 'seven-wonders-scorer-sign-in',
  templateUrl: './sign-in.component.html',
  standalone: true,
})
export class SignInComponent {
  readonly #authService = inject(AuthService);
  readonly #router = inject(Router);

  /** ログイン処理中かどうか */
  public readonly isLoading = signal(false);

  /** エラーメッセージ */
  public readonly errorMessage = signal('');

  /**
   * Google アカウントでログインし、成功したらルーム入力画面へ進む
   */
  public async signInWithGoogle(): Promise<void> {
    this.isLoading.set(true);
    this.errorMessage.set('');

    const result = await this.#authService.signInWithGoogle();
    if (result === 'success') {
      await this.#router.navigate(['/login']);
      return;
    }

    this.errorMessage.set(ERROR_MESSAGES[result] ?? '');
    this.isLoading.set(false);
  }
}
