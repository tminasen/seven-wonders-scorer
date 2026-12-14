import {
  ALLOWED_SIGN_IN_PROVIDERS,
  resolveFirebaseAuthConfig,
} from './firebase-auth.config';

describe('resolveFirebaseAuthConfig', () => {
  it('should use FIREBASE_PROJECT_ID when it is set', () => {
    // Given
    const env = {
      FIREBASE_PROJECT_ID: 'from-firebase',
      GOOGLE_CLOUD_PROJECT: 'from-gcp',
    };

    // When
    const config = resolveFirebaseAuthConfig(env);

    // Then
    expect(config).toEqual({ projectId: 'from-firebase' });
  });

  it('should fall back to GOOGLE_CLOUD_PROJECT when FIREBASE_PROJECT_ID is not set', () => {
    // Given
    const env = { GOOGLE_CLOUD_PROJECT: 'from-gcp' };

    // When
    const config = resolveFirebaseAuthConfig(env);

    // Then
    expect(config).toEqual({ projectId: 'from-gcp' });
  });

  it('should throw when no project ID is set', () => {
    // Given
    const env = {};

    // When
    const resolve = () => resolveFirebaseAuthConfig(env);

    // Then
    expect(resolve).toThrow('FIREBASE_PROJECT_ID');
  });

  it('should throw when the Auth emulator is configured in production', () => {
    // Given
    const env = {
      NODE_ENV: 'production',
      FIREBASE_PROJECT_ID: 'project',
      FIREBASE_AUTH_EMULATOR_HOST: '127.0.0.1:9099',
    };

    // When
    const resolve = () => resolveFirebaseAuthConfig(env);

    // Then
    expect(resolve).toThrow('FIREBASE_AUTH_EMULATOR_HOST');
  });

  it('should allow the Auth emulator outside production', () => {
    // Given
    const env = {
      NODE_ENV: 'development',
      FIREBASE_PROJECT_ID: 'demo-seven-wonders-scorer',
      FIREBASE_AUTH_EMULATOR_HOST: '127.0.0.1:9099',
    };

    // When
    const config = resolveFirebaseAuthConfig(env);

    // Then
    expect(config).toEqual({ projectId: 'demo-seven-wonders-scorer' });
  });
});

describe('ALLOWED_SIGN_IN_PROVIDERS', () => {
  it('should allow only Google', () => {
    // Then
    expect([...ALLOWED_SIGN_IN_PROVIDERS]).toEqual(['google.com']);
  });
});
