import type { ParseKeys } from 'i18next';

import { toAuthErrorCode, type AuthErrorCode } from '../api/authErrors';

const MESSAGE_KEYS: Record<AuthErrorCode, ParseKeys> = {
  invalid_otp: 'auth.errors.invalidOtp',
  send_failed: 'auth.errors.sendFailed',
  rate_limited: 'auth.errors.tooManyAttempts',
  save_failed: 'role.saveFailed',
  not_an_officer: 'companyLogin.notAnOfficer',
  unknown: 'errors.generic',
};

/** i18n key for any error thrown by the auth API. */
export function authErrorMessageKey(error: unknown): ParseKeys {
  return MESSAGE_KEYS[toAuthErrorCode(error)];
}
