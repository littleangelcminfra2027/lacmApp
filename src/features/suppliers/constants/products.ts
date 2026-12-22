export const SUPPLIER_PRODUCTS = [
  'cement',
  'steel',
  'sand',
  'aggregate',
  'bricks',
  'tiles',
  'paint',
  'plumbing',
  'electrical',
  'hardware',
] as const;

export type SupplierProduct = (typeof SUPPLIER_PRODUCTS)[number];

/** Choices for "We deliver up to". */
export const DELIVERY_RADIUS_OPTIONS_KM = [5, 10, 20, 50, 100] as const;

/** Monday first, as in the design. Values match Date#getDay() (0 = Sunday). */
export const WEEK_DAYS = [1, 2, 3, 4, 5, 6, 0] as const;
export type WeekDay = (typeof WEEK_DAYS)[number];
