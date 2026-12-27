import { supabase } from '@/services/supabase/client';
import { delay } from '@/utils/delay';

import type { AddExpenseValues } from '../schemas/addExpenseSchema';
import { createSampleExpenses } from './sampleExpenses';
import type { Expense } from './types';

/**
 * Expenses written down for a site. In demo mode they live in memory for this
 * app session, starting from the sample site. In live mode they are read from
 * and saved to Supabase.
 */

const EXPENSES_TABLE = 'site_expenses';
const DEMO_DELAY_MS = 250;

let demoExpenses: Expense[] = [];

/** Puts the demo expenses back to the samples. Used by tests and between users. */
export function resetDemoExpenses(): void {
  demoExpenses = createSampleExpenses();
}
resetDemoExpenses();

interface ExpenseRow {
  id: string;
  site_id: string;
  type: Expense['type'];
  amount: number;
  paid_to: string;
  date: string;
  method: Expense['method'];
}

export async function fetchExpenses(siteId: string): Promise<Expense[]> {
  if (!supabase) {
    await delay(DEMO_DELAY_MS);
    return demoExpenses.filter(expense => expense.siteId === siteId);
  }
  const { data, error } = await supabase
    .from(EXPENSES_TABLE)
    .select('id, site_id, type, amount, paid_to, date, method')
    .eq('site_id', siteId)
    .returns<ExpenseRow[]>();
  if (error) {
    throw new Error(error.message);
  }
  return data.map(row => ({
    id: row.id,
    siteId: row.site_id,
    type: row.type,
    amount: row.amount,
    paidTo: row.paid_to,
    date: row.date,
    method: row.method,
  }));
}

export async function addExpense(
  siteId: string,
  values: AddExpenseValues,
): Promise<void> {
  if (!supabase) {
    await delay(DEMO_DELAY_MS);
    demoExpenses = [...demoExpenses, { id: `exp-${Date.now()}`, siteId, ...values }];
    return;
  }
  const { error } = await supabase.from(EXPENSES_TABLE).insert({
    site_id: siteId,
    type: values.type,
    amount: values.amount,
    paid_to: values.paidTo,
    date: values.date,
    method: values.method,
  });
  if (error) {
    throw new Error(error.message);
  }
}
