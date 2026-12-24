import type { RateUnit } from '@/features/network';
import { supabase } from '@/services/supabase/client';
import { delay } from '@/utils/delay';

import type { WorkOrderStatus } from '../constants/contracts';

import { SAMPLE_BILLS, SAMPLE_PAYMENTS, SAMPLE_WORK_ORDERS } from './sampleContracts';
import type {
  Bill,
  BillStatus,
  ContractDocument,
  ContractVendor,
  Payment,
  WorkOrder,
  WorkOrderEvent,
} from './types';

/**
 * A company's work orders, vendor bills and payments (designs 48, 49 and 67).
 * Demo mode serves the sample company's contracts and keeps approvals in
 * memory.
 */

const DEMO_DELAY_MS = 200;
/** The sample company the demo contracts belong to. */
const SAMPLE_COMPANY_ID = 'co-1';

let demoBillStatus: Record<string, BillStatus> = {};

/** Forgets bills approved in demo mode. Used by tests. */
export function resetDemoContracts(): void {
  demoBillStatus = {};
}

const withDemoStatus = (bill: Bill): Bill => ({
  ...bill,
  status: demoBillStatus[bill.id] ?? bill.status,
});

interface WorkOrderRow {
  id: string;
  code: string;
  project_id: string;
  title: string;
  terms: string;
  vendor: ContractVendor;
  status: WorkOrderStatus;
  rate_rupees: number;
  rate_unit: RateUnit;
  value_rupees: number;
  starts_on: string;
  ends_on: string;
  payment_days: number;
  events: WorkOrderEvent[];
  documents: ContractDocument[];
  projects: { name: string } | null;
}

interface BillRow {
  id: string;
  number: string;
  work_order_id: string;
  vendor_name: string;
  billed_to: string;
  lines: Bill['lines'];
  taxes: Bill['taxes'];
  due_on: string;
  status: BillStatus;
  work_orders: { code: string } | null;
}

interface PaymentRow {
  id: string;
  vendor_name: string;
  paid_on: string;
  amount_rupees: number;
  work_orders: { code: string } | null;
}

const WORK_ORDER_COLUMNS =
  'id, code, project_id, title, terms, vendor, status, rate_rupees, rate_unit, value_rupees, starts_on, ends_on, payment_days, events, documents, projects(name)';
const BILL_COLUMNS =
  'id, number, work_order_id, vendor_name, billed_to, lines, taxes, due_on, status, work_orders(code)';

function workOrderFromRow(row: WorkOrderRow): WorkOrder {
  return {
    id: row.id,
    code: row.code,
    projectId: row.project_id,
    projectName: row.projects?.name ?? '',
    title: row.title,
    terms: row.terms,
    vendor: row.vendor,
    status: row.status,
    rateRupees: row.rate_rupees,
    rateUnit: row.rate_unit,
    valueRupees: row.value_rupees,
    startsOn: row.starts_on,
    endsOn: row.ends_on,
    paymentDays: row.payment_days,
    events: row.events,
    documents: row.documents,
  };
}

function billFromRow(row: BillRow): Bill {
  return {
    id: row.id,
    number: row.number,
    workOrderId: row.work_order_id,
    workOrderCode: row.work_orders?.code ?? '',
    vendorName: row.vendor_name,
    billedTo: row.billed_to,
    lines: row.lines,
    taxes: row.taxes,
    dueOn: row.due_on,
    status: row.status,
  };
}

/** The company's work orders, newest first. */
export async function fetchWorkOrders(companyId: string): Promise<WorkOrder[]> {
  if (!supabase) {
    await delay(DEMO_DELAY_MS);
    return companyId === SAMPLE_COMPANY_ID ? [...SAMPLE_WORK_ORDERS] : [];
  }
  const { data, error } = await supabase
    .from('work_orders')
    .select(WORK_ORDER_COLUMNS)
    .eq('company_id', companyId)
    .order('starts_on', { ascending: false })
    .returns<WorkOrderRow[]>();
  if (error) {
    throw new Error(error.message);
  }
  return data.map(workOrderFromRow);
}

/** One work order, or null when there is no such work order. */
export async function fetchWorkOrder(workOrderId: string): Promise<WorkOrder | null> {
  if (!supabase) {
    await delay(DEMO_DELAY_MS);
    return SAMPLE_WORK_ORDERS.find(order => order.id === workOrderId) ?? null;
  }
  const { data, error } = await supabase
    .from('work_orders')
    .select(WORK_ORDER_COLUMNS)
    .eq('id', workOrderId)
    .maybeSingle<WorkOrderRow>();
  if (error) {
    throw new Error(error.message);
  }
  return data ? workOrderFromRow(data) : null;
}

/** The company's bills, the ones due soonest first. */
export async function fetchBills(companyId: string): Promise<Bill[]> {
  if (!supabase) {
    await delay(DEMO_DELAY_MS);
    return companyId === SAMPLE_COMPANY_ID ? SAMPLE_BILLS.map(withDemoStatus) : [];
  }
  const { data, error } = await supabase
    .from('bills')
    .select(BILL_COLUMNS)
    .eq('company_id', companyId)
    .order('due_on')
    .returns<BillRow[]>();
  if (error) {
    throw new Error(error.message);
  }
  return data.map(billFromRow);
}

/** Payments the company made, newest first. */
export async function fetchPayments(companyId: string): Promise<Payment[]> {
  if (!supabase) {
    await delay(DEMO_DELAY_MS);
    return companyId === SAMPLE_COMPANY_ID ? [...SAMPLE_PAYMENTS] : [];
  }
  const { data, error } = await supabase
    .from('payments')
    .select('id, vendor_name, paid_on, amount_rupees, work_orders(code)')
    .eq('company_id', companyId)
    .order('paid_on', { ascending: false })
    .returns<PaymentRow[]>();
  if (error) {
    throw new Error(error.message);
  }
  return data.map(row => ({
    id: row.id,
    vendorName: row.vendor_name,
    workOrderCode: row.work_orders?.code ?? null,
    paidOn: row.paid_on,
    amountRupees: row.amount_rupees,
  }));
}

/**
 * Approves a bill for payment on its due date (designs 49 and 79). The
 * money itself moves outside the app for now; this records the approval.
 */
export async function approveBill(billId: string): Promise<void> {
  if (!supabase) {
    await delay(DEMO_DELAY_MS);
    demoBillStatus = { ...demoBillStatus, [billId]: 'approved' };
    return;
  }
  const { error } = await supabase
    .from('bills')
    .update({ status: 'approved' })
    .eq('id', billId)
    .eq('status', 'pending');
  if (error) {
    throw new Error(error.message);
  }
}
