const mockVerifyIdToken = jest.fn();
const mockInitializeApp = jest.fn();
const mockGetApps = jest.fn();

jest.mock('firebase-admin/app', () => ({
  getApps: () => mockGetApps(),
  initializeApp: (...args: unknown[]) => mockInitializeApp(...args),
}));

jest.mock('firebase-admin/auth', () => ({
  getAuth: () => ({ verifyIdToken: mockVerifyIdToken }),
}));

import { FirebaseIdTokenVerifier } from './firebase-id-token-verifier';

describe('FirebaseIdTokenVerifier', () => {
  const originalEnv = process.env;

  beforeEach(() => {
    process.env = { ...originalEnv, FIREBASE_PROJECT_ID: 'test-project' };
    delete process.env.FIREBASE_AUTH_EMULATOR_HOST;
    mockVerifyIdToken.mockReset();
    mockInitializeApp
      .mockReset()
      .mockReturnValue({ name: 'seven-wonders-auth' });
    mockGetApps.mockReset().mockReturnValue([]);
  });

  afterAll(() => {
    process.env = originalEnv;
  });

  it('should initialize a Firebase app with the configured project ID', () => {
    // When
    new FirebaseIdTokenVerifier();

    // Then
    expect(mockInitializeApp).toHaveBeenCalledWith(
      { projectId: 'test-project' },
      'seven-wonders-auth',
    );
  });

  it('should reuse the Firebase app when it is already initialized', () => {
    // Given
    mockGetApps.mockReturnValue([{ name: 'seven-wonders-auth' }]);

    // When
    new FirebaseIdTokenVerifier();

    // Then
    expect(mockInitializeApp).not.toHaveBeenCalled();
  });

  it('should return uid and provider for a Google token', async () => {
    // Given
    mockVerifyIdToken.mockResolvedValue({
      uid: 'uid-1',
      firebase: { sign_in_provider: 'google.com' },
    });
    const verifier = new FirebaseIdTokenVerifier();

    // When
    const user = await verifier.verify('token');

    // Then
    expect(mockVerifyIdToken).toHaveBeenCalledWith('token');
    expect(user).toEqual({ uid: 'uid-1', signInProvider: 'google.com' });
  });

  it('should reject a token from a provider that is not allowed', async () => {
    // Given
    mockVerifyIdToken.mockResolvedValue({
      uid: 'uid-1',
      firebase: { sign_in_provider: 'anonymous' },
    });
    const verifier = new FirebaseIdTokenVerifier();

    // When
    const result = verifier.verify('token');

    // Then
    await expect(result).rejects.toThrow('Sign-in provider is not allowed');
  });

  it('should reject when the Admin SDK rejects the token', async () => {
    // Given
    mockVerifyIdToken.mockRejectedValue(new Error('auth/id-token-expired'));
    const verifier = new FirebaseIdTokenVerifier();

    // When
    const result = verifier.verify('token');

    // Then
    await expect(result).rejects.toThrow('auth/id-token-expired');
  });
});
