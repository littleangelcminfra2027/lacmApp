import type { RootStackScreenProps } from '@/navigation/types';

import { ContractsView } from '../components/ContractsView';

type Props = RootStackScreenProps<'Contracts'>;

/** Contracts opened from the dashboard or from a bill. */
export function ContractsScreen({ navigation, route }: Props) {
  const { companyId, tab } = route.params;
  return (
    <ContractsView
      companyId={companyId}
      initialTab={tab}
      onBack={navigation.goBack}
      onOpenWorkOrder={workOrderId =>
        navigation.navigate('WorkOrder', { workOrderId, companyId })
      }
      onOpenBill={billId => navigation.navigate('Billing', { companyId, billId })}
    />
  );
}
