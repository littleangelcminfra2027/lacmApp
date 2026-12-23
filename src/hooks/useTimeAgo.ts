import { useCallback } from 'react';
import { useTranslation } from 'react-i18next';

import { timeAgo } from '@/utils/timeAgo';

/** Returns a function that turns an ISO date-time into "10 min ago", "Yesterday"... */
export function useTimeAgo() {
  const { t } = useTranslation();
  return useCallback(
    (isoDateTime: string) => {
      const ago = timeAgo(isoDateTime);
      return ago.unit === 'justNow' || ago.unit === 'yesterday'
        ? t(`common.ago.${ago.unit}`)
        : t(`common.ago.${ago.unit}`, { count: ago.count });
    },
    [t],
  );
}
