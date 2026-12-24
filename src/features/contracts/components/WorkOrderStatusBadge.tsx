import { useTranslation } from 'react-i18next';

import { Badge, type BadgeProps } from '@/components';

import type { WorkOrderStatus } from '../constants/contracts';

const TONES: Record<WorkOrderStatus, NonNullable<BadgeProps['tone']>> = {
  awaitingSign: 'accent',
  accepted: 'success',
  billed: 'neutral',
  paid: 'success',
};

export function WorkOrderStatusBadge({ status }: { status: WorkOrderStatus }) {
  const { t } = useTranslation();
  return <Badge label={t(`contracts.status.${status}`)} tone={TONES[status]} />;
}
