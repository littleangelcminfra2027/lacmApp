import {
  companySignupSchema,
  EMPTY_COMPANY_SIGNUP,
} from '../schemas/companySignupSchema';

const valid = {
  ...EMPTY_COMPANY_SIGNUP,
  companyName: 'Suryaveer Renewables Pvt Ltd',
  gstin: '08abcde1234f1z5',
  headOffice: 'Malviya Nagar, Jaipur',
  sectors: ['solar' as const],
  states: ['RJ' as const],
  officers: [
    {
      name: 'Rohit Agarwal',
      level: 'procurementHead' as const,
      email: 'Procurement@Suryaveer.example',
      listed: true,
    },
  ],
};

describe('companySignupSchema', () => {
  it('upper-cases the GSTIN and lower-cases emails', () => {
    const result = companySignupSchema.parse(valid);
    expect(result.gstin).toBe('08ABCDE1234F1Z5');
    expect(result.officers[0]?.email).toBe('procurement@suryaveer.example');
  });

  it('rejects a GSTIN in the wrong shape', () => {
    const result = companySignupSchema.safeParse({ ...valid, gstin: '08ABCDE1234' });
    expect(result.error?.issues[0]?.message).toBe('companySignup.errors.gstin');
  });

  it('rejects two officers with the same email, whatever the case', () => {
    const [admin] = valid.officers;
    const result = companySignupSchema.safeParse({
      ...valid,
      officers: [
        admin,
        {
          ...admin,
          name: 'Vikram',
          email: 'PROCUREMENT@suryaveer.example',
          listed: false,
        },
      ],
    });
    expect(result.error?.issues[0]?.message).toBe('companySignup.errors.duplicateEmail');
  });
});
