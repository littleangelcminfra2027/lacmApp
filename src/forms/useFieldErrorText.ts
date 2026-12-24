import type { ParseKeys } from 'i18next';
import { useCallback } from 'react';
import { useTranslation } from 'react-i18next';

/**
 * Form schemas use i18n keys as error messages; this turns one into text. Takes
 * any error with a message, including the ones React Hook Form gives for a
 * whole array or object field.
 */
export function useFieldErrorText() {
  const { t } = useTranslation();
  return useCallback(
    (error?: { message?: string }) =>
      error?.message ? t(error.message as ParseKeys) : undefined,
    [t],
  );
}
