import { workEmailSchema } from '../schemas/workEmailSchema';

describe('workEmailSchema', () => {
  it('trims and lower-cases the email', () => {
    expect(
      workEmailSchema.parse({ email: '  Rohit.Agarwal@Suryaveer.example ' }),
    ).toEqual({
      email: 'rohit.agarwal@suryaveer.example',
    });
  });

  it('rejects something that is not an email', () => {
    const result = workEmailSchema.safeParse({ email: 'rohit' });
    expect(result.error?.issues[0]?.message).toBe('companyLogin.errors.email');
  });
});
