import type { RateUnit } from '@/features/network';

import type { TaxKind, WorkOrderStatus, WorkOrderStep } from '../constants/contracts';

/** The vendor on a work order, enough to show and chat with them. */
export interface ContractVendor {
  id: string;
  name: string;
  /** E.164 phone number. Sample data uses dummies that reach nobody. */
  phone: string;
  verified: boolean;
}

export interface WorkOrderEvent {
  step: WorkOrderStep;
  /** ISO date the step happened. */
  on: string;
  /** Who did it, or the invoice number for a bill. */
  by: string;
}

export interface ContractDocument {
  id: string;
  name: string;
  /** ISO date it was signed, or null while it waits for a signature. */
  signedOn: string | null;
  /** Download link; missing until documents are stored for real. */
  url?: string;
}

/** A work order the company gave a vendor (designs 48 and 67). */
export interface WorkOrder {
  id: string;
  /** Printed number, e.g. "WO-2412-118". */
  code: string;
  projectId: string;
  projectName: string;
  /** e.g. "Dumpers, 6 nos". */
  title: string;
  /** e.g. "With drivers". */
  terms: string;
  vendor: ContractVendor;
  status: WorkOrderStatus;
  rateRupees: number;
  rateUnit: RateUnit;
  valueRupees: number;
  /** ISO dates. */
  startsOn: string;
  endsOn: string;
  /** Days the company has to pay a bill. */
  paymentDays: number;
  events: WorkOrderEvent[];
  documents: ContractDocument[];
}

export interface BillLine {
  label: string;
  amountRupees: number;
}

export interface BillTax {
  kind: TaxKind;
  percent: number;
}

export type BillStatus = 'pending' | 'approved' | 'paid';

/** A vendor's GST invoice on a work order (design 49). */
export interface Bill {
  id: string;
  /** Printed number, e.g. "INV-2412-0458". */
  number: string;
  workOrderId: string;
  workOrderCode: string;
  vendorName: string;
  /** Who the bill is made out to. */
  billedTo: string;
  lines: BillLine[];
  taxes: BillTax[];
  /** ISO date the company should pay by. */
  dueOn: string;
  status: BillStatus;
  /** The vendor's PDF; missing until documents are stored for real. */
  pdfUrl?: string;
}

/** Money the company has paid a vendor. */
export interface Payment {
  id: string;
  vendorName: string;
  /** The work order code, or null for an advance. */
  workOrderCode: string | null;
  paidOn: string;
  amountRupees: number;
}
