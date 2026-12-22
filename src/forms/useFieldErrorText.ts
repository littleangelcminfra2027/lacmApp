import type { ParseKeys } from 'i18next';
import { useCallback } from 'react';
import type { FieldError } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

/** Form schemas use i18n keys as error messages; this turns one into text. */
export function useFieldErrorText() {
  const { t } = useTranslation();
  return useCallback(
    (error?: FieldError) => (error?.message ? t(error.message as ParseKeys) : undefined),
    [t],
  );
}
