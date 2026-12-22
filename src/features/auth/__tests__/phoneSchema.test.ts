import { phoneFormSchema } from '../schemas/phoneSchema';

describe('phoneFormSchema', () => {
  it('returns the 10-digit number for valid input', () => {
    expect(phoneFormSchema.parse({ phone: '+91 98290 41234' })).toEqual({
      phone: '9829041234',
    });
  });

  it('rejects invalid numbers with an i18n key as the message', () => {
    const result = phoneFormSchema.safeParse({ phone: '12345' });
    expect(result.success).toBe(false);
    expect(result.error?.issues[0]?.message).toBe('auth.errors.invalidPhone');
  });
});
