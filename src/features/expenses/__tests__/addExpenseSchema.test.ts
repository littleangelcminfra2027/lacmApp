import { addExpenseSchema, emptyExpense } from '../schemas/addExpenseSchema';

const valid = {
  ...emptyExpense(),
  type: 'transport' as const,
  amount: '1800',
  paidTo: 'Shyam tractor',
};

describe('addExpenseSchema', () => {
  it('accepts an expense paid today', () => {
    expect(addExpenseSchema.parse(valid)).toMatchObject({
      amount: 1800,
      type: 'transport',
    });
  });

  it.each([
    ['amount', '', 'expenses.errors.amount'],
    ['paidTo', 'S', 'expenses.errors.paidTo'],
    ['date', '2999-01-01', 'expenses.errors.date'],
  ])('rejects a bad %s with an i18n key', (field, value, message) => {
    const result = addExpenseSchema.safeParse({ ...valid, [field]: value });
    expect(result.error?.issues[0]?.message).toBe(message);
  });
});
