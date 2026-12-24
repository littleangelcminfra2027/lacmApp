/** Where a work order stands. Names are under `contracts.status.*`. */
export const WORK_ORDER_STATUSES = [
  'awaitingSign',
  'accepted',
  'billed',
  'paid',
] as const;
export type WorkOrderStatus = (typeof WORK_ORDER_STATUSES)[number];

/** Steps on a work order's progress list (design 67), in order. */
export const WORK_ORDER_STEPS = ['issued', 'signed', 'started', 'billRaised'] as const;
export type WorkOrderStep = (typeof WORK_ORDER_STEPS)[number];

/** Tabs on the Contracts screen (design 48). */
export const CONTRACT_TABS = ['workOrders', 'agreements', 'bills', 'payments'] as const;
export type ContractTab = (typeof CONTRACT_TABS)[number];

/** GST on an invoice: CGST + SGST within a state, IGST across states. */
export const TAX_KINDS = ['cgst', 'sgst', 'igst'] as const;
export type TaxKind = (typeof TAX_KINDS)[number];

/** LACM's service fee, as a share of the bill before tax. Wages carry no fee. */
export const LACM_FEE_PERCENT = 2;
/** GST charged on LACM's fee. */
export const GST_ON_FEE_PERCENT = 18;
