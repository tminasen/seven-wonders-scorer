import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { SignInComponent } from './sign-in.component';
import { FirebaseAuthClient } from '../../auth/firebase-auth.client';
import { FakeFirebaseAuthClient } from '../../auth/testing/fake-firebase-auth.client';

describe('SignInComponent', () => {
  let fixture: ComponentFixture<SignInComponent>;
  let client: FakeFirebaseAuthClient;
  let navigate: jest.SpyInstance;

  const clickSignIn = async () => {
    const button: HTMLButtonElement = fixture.nativeElement.querySelector(
      '[data-testid="google-sign-in"]',
    );
    button.click();
    await fixture.whenStable();
    fixture.detectChanges();
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SignInComponent],
    }).compileComponents();

    client = TestBed.inject(
      FirebaseAuthClient,
    ) as unknown as FakeFirebaseAuthClient;
    navigate = jest
      .spyOn(TestBed.inject(Router), 'navigate')
      .mockResolvedValue(true);
    fixture = TestBed.createComponent(SignInComponent);
    fixture.detectChanges();
  });

  it('ログインに成功したらルーム入力画面へ進むこと', async () => {
    // Act
    await clickSignIn();

    // Assert
    expect(navigate).toHaveBeenCalledWith(['/login']);
  });

  it('ポップアップを閉じた場合はエラーを出さずにボタンを戻すこと', async () => {
    // Arrange
    client.signInResult = 'cancelled';

    // Act
    await clickSignIn();

    // Assert
    expect(navigate).not.toHaveBeenCalled();
    expect(fixture.nativeElement.querySelector('[role="alert"]')).toBeNull();
    expect(
      fixture.nativeElement.querySelector('[data-testid="google-sign-in"]')
        .disabled,
    ).toBe(false);
  });

  it('ポップアップがブロックされたら案内を表示すること', async () => {
    // Arrange
    client.signInResult = 'popup-blocked';

    // Act
    await clickSignIn();

    // Assert
    expect(
      fixture.nativeElement.querySelector('[role="alert"]').textContent,
    ).toContain('ポップアップがブロックされました');
  });

  it('ログインに失敗したらエラーを表示すること', async () => {
    // Arrange
    client.signInResult = 'failed';

    // Act
    await clickSignIn();

    // Assert
    expect(navigate).not.toHaveBeenCalled();
    expect(
      fixture.nativeElement.querySelector('[role="alert"]').textContent,
    ).toContain('ログインできませんでした');
  });
});
