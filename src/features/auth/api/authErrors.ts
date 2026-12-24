export type AuthErrorCode =
  | 'invalid_otp'
  | 'send_failed'
  | 'rate_limited'
  | 'save_failed'
  | 'not_an_officer'
  | 'unknown';

export class AuthError extends Error {
  readonly code: AuthErrorCode;

  constructor(code: AuthErrorCode, message?: string) {
    super(message ?? code);
    this.name = 'AuthError';
    this.code = code;
  }
}

export function toAuthErrorCode(error: unknown): AuthErrorCode {
  return error instanceof AuthError ? error.code : 'unknown';
}
