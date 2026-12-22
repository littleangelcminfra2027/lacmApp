const COUNTRY_CODE = '+91';

/** Keeps only digits and drops a leading 91 or 0 so we always hold 10 digits. */
export function normalizeIndianMobile(input: string): string {
  const digits = input.replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('91')) {
    return digits.slice(2);
  }
  if (digits.length === 11 && digits.startsWith('0')) {
    return digits.slice(1);
  }
  return digits;
}

/** Indian mobile numbers have 10 digits and start with 6, 7, 8 or 9. */
export function isValidIndianMobile(input: string): boolean {
  return /^[6-9]\d{9}$/.test(normalizeIndianMobile(input));
}

/** "9829041234" -> "98290 41234" */
export function formatIndianMobile(input: string): string {
  const digits = normalizeIndianMobile(input);
  if (digits.length <= 5) {
    return digits;
  }
  return `${digits.slice(0, 5)} ${digits.slice(5, 10)}`;
}

/** "9829041234" -> "+919829041234", the format Supabase Auth expects. */
export function toE164(input: string): string {
  return `${COUNTRY_CODE}${normalizeIndianMobile(input)}`;
}

/** "9829041234" -> "+91 98290 41234" for display. */
export function toDisplayPhone(input: string): string {
  return `${COUNTRY_CODE} ${formatIndianMobile(input)}`;
}
