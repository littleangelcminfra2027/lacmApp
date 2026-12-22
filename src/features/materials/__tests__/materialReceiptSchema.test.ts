import {
  emptyMaterialReceipt,
  materialReceiptSchema,
} from '../schemas/materialReceiptSchema';

const valid = {
  ...emptyMaterialReceipt(),
  quantity: '1.25',
  supplier: 'Shree Balaji Building Material',
  rate: '385',
};

describe('materialReceiptSchema', () => {
  it('accepts a delivery with a decimal quantity', () => {
    expect(materialReceiptSchema.parse(valid)).toMatchObject({
      quantity: 1.25,
      rate: 385,
    });
  });

  it.each([
    ['quantity', '0', 'materials.errors.quantity'],
    ['quantity', '1.255', 'materials.errors.quantity'],
    ['supplier', 'S', 'materials.errors.supplier'],
    ['rate', '38.5', 'materials.errors.rate'],
  ])('rejects a bad %s with an i18n key', (field, value, message) => {
    const result = materialReceiptSchema.safeParse({ ...valid, [field]: value });
    expect(result.error?.issues[0]?.message).toBe(message);
  });
});
