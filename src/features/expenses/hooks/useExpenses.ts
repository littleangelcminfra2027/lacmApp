import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';

import { useMaterialReceipts } from '@/features/materials';

import { addExpense, fetchExpenses } from '../api/expensesApi';
import type { SpendingItem } from '../api/types';
import type { AddExpenseValues } from '../schemas/addExpenseSchema';

export const expenseQueryKeys = {
  site: (siteId: string) => ['expenses', siteId] as const,
};

export function useExpenses(siteId: string) {
  return useQuery({
    queryKey: expenseQueryKeys.site(siteId),
    queryFn: () => fetchExpenses(siteId),
  });
}

/**
 * Everything spent on a site: expenses written down by hand plus material
 * deliveries from the material log, so a delivery is never entered twice.
 */
export function useSiteSpending(siteId: string) {
  const { t } = useTranslation();
  const expenses = useExpenses(siteId);
  const receipts = useMaterialReceipts(siteId);

  const items = useMemo<SpendingItem[] | undefined>(() => {
    if (!expenses.data || !receipts.data) {
      return undefined;
    }
    return [
      ...expenses.data.map(expense => ({
        id: expense.id,
        type: expense.type,
        title: expense.paidTo,
        amount: expense.amount,
        date: expense.date,
        source: 'expense' as const,
      })),
      ...receipts.data.map(receipt => ({
        id: receipt.id,
        type: 'material' as const,
        title: t('expenses.materialLine', {
          material: t(`materials.types.${receipt.material}`),
          supplier: receipt.supplier,
        }),
        amount: receipt.total,
        date: receipt.date,
        source: 'material' as const,
      })),
    ];
  }, [expenses.data, receipts.data, t]);

  return {
    items,
    isPending: expenses.isPending || receipts.isPending,
    isError: expenses.isError || receipts.isError,
  };
}

export function useAddExpense(siteId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (values: AddExpenseValues) => addExpense(siteId, values),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: expenseQueryKeys.site(siteId) }),
  });
}
