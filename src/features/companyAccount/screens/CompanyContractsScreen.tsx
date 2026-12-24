import { ClipboardCheck } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';

import { AppHeader, EmptyState, LoadingView, Screen } from '@/components';
import { ContractsView } from '@/features/contracts';
import type { MainTabScreenProps } from '@/navigation/types';

import { useCompanyId } from '../hooks/useCompanyDashboard';

type Props = MainTabScreenProps<'Sites'>;

/** The company's Contracts tab (design 48 as a tab). */
export function CompanyContractsScreen({ navigation }: Props) {
  const { t } = useTranslation();
  const { companyId, isPending } = useCompanyId();

  if (isPending) {
    return <LoadingView />;
  }
  if (!companyId) {
    return (
      <Screen edges={[]} header={<AppHeader title={t('contracts.title')} />}>
        <EmptyState
          icon={ClipboardCheck}
          title={t('companyDashboard.reviewTitle')}
          body={t('companyDashboard.reviewBody')}
        />
      </Screen>
    );
  }
  return (
    <ContractsView
      companyId={companyId}
      onOpenWorkOrder={workOrderId =>
        navigation.navigate('WorkOrder', { workOrderId, companyId })
      }
      onOpenBill={billId => navigation.navigate('Billing', { companyId, billId })}
    />
  );
}
