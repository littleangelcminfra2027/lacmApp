import { EMPTY_SUPPLIER_SHOP, supplierShopSchema } from '../schemas/supplierShopSchema';

const validShop = {
  ...EMPTY_SUPPLIER_SHOP,
  shopName: 'Shree Balaji Building Material',
  ownerName: 'Mahesh Agarwal',
  products: ['cement' as const, 'sand' as const],
  address: 'Tonk Road, opposite Durgapura station',
  city: 'Jaipur',
  pincode: '302018',
  district: 'Jaipur',
  state: 'Rajasthan',
};

describe('supplierShopSchema', () => {
  it('accepts a shop without a GST number', () => {
    expect(supplierShopSchema.safeParse(validShop).success).toBe(true);
  });

  it('accepts a valid GST number typed in lower case', () => {
    const result = supplierShopSchema.parse({
      ...validShop,
      gstNumber: '08abcde1234f1z5',
    });
    expect(result.gstNumber).toBe('08ABCDE1234F1Z5');
  });

  it.each([
    ['gstNumber', '08ABCDE1234', 'supplierSignup.errors.gst'],
    ['products', [], 'supplierSignup.errors.products'],
    ['openDays', [], 'supplierSignup.errors.days'],
    ['shopName', 'S', 'forms.errors.required'],
  ])('rejects a bad %s with an i18n key', (field, value, message) => {
    const result = supplierShopSchema.safeParse({ ...validShop, [field]: value });
    expect(result.success).toBe(false);
    expect(result.error?.issues[0]?.message).toBe(message);
  });

  it('rejects a closing time that is not after the opening time', () => {
    const result = supplierShopSchema.safeParse({
      ...validShop,
      opensAtHour: 18,
      closesAtHour: 9,
    });
    expect(result.error?.issues[0]?.path).toEqual(['closesAtHour']);
    expect(result.error?.issues[0]?.message).toBe('supplierSignup.errors.hours');
  });
});
