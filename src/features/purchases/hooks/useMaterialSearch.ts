import { useTranslation } from 'react-i18next';

import { matchesWords } from '@/utils/matchesWords';

import { PURCHASE_CATEGORIES, type PurchaseCategory } from '../constants/purchases';

/** Materials that match the words typed on Search, in English or the user's language. */
export function useMaterialSearch(query: string): PurchaseCategory[] {
  const { t } = useTranslation();
  return PURCHASE_CATEGORIES.filter(category =>
    matchesWords(query, [category, t(`products.${category}`)]),
  );
}
