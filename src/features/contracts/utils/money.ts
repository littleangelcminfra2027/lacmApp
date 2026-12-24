import {
  GST_ON_FEE_PERCENT,
  LACM_FEE_PERCENT,
  type TaxKind,
} from '../constants/contracts';
import type { Bill, WorkOrder } from '../api/types';

const percentOf = (amount: number, percent: number) =>
  Math.round((amount * percent) / 100);

export interface BillTotals {
  /** Before tax. */
  taxable: number;
  taxes: { kind: TaxKind; percent: number; amount: number }[];
  total: number;
}

/** An invoice's lines, GST and total, in whole rupees. */
export function billTotals(bill: Pick<Bill, 'lines' | 'taxes'>): BillTotals {
  const taxable = bill.lines.reduce((sum, line) => sum + line.amountRupees, 0);
  const taxes = bill.taxes.map(tax => ({
    ...tax,
    amount: percentOf(taxable, tax.percent),
  }));
  return {
    taxable,
    taxes,
    total: taxable + taxes.reduce((sum, tax) => sum + tax.amount, 0),
  };
}

export interface MoneySplit {
  companyPays: number;
  lacmFee: number;
  gstOnFee: number;
  vendorReceives: number;
}

/**
 * How a bill's money moves (design 49): the company pays the invoice total,
 * LACM keeps its fee on the amount before tax plus GST on that fee, and the
 * vendor receives the rest.
 */
export function moneySplit(bill: Pick<Bill, 'lines' | 'taxes'>): MoneySplit {
  const { taxable, total } = billTotals(bill);
  const lacmFee = percentOf(taxable, LACM_FEE_PERCENT);
  const gstOnFee = percentOf(lacmFee, GST_ON_FEE_PERCENT);
  return {
    companyPays: total,
    lacmFee,
    gstOnFee,
    vendorReceives: total - lacmFee - gstOnFee,
  };
}

export interface ContractStats {
  /** Work orders not yet paid off. */
  active: number;
  awaitingSign: number;
  totalValue: number;
}

export function contractStats(workOrders: readonly WorkOrder[]): ContractStats {
  return {
    active: workOrders.filter(order => order.status !== 'paid').length,
    awaitingSign: workOrders.filter(order => order.status === 'awaitingSign').length,
    totalValue: workOrders.reduce((sum, order) => sum + order.valueRupees, 0),
  };
}

/** What the company still has to approve, in rupees. */
export function pendingBillsTotal(bills: readonly Bill[]): number {
  return bills
    .filter(bill => bill.status === 'pending')
    .reduce((sum, bill) => sum + billTotals(bill).total, 0);
}
