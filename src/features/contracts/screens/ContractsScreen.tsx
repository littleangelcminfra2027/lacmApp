import { FileText } from 'lucide-react-native';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import {
  AnimatedListItem,
  AppHeader,
  Card,
  EmptyState,
  Screen,
  SegmentedControl,
  SkeletonList,
  StatTile,
} from '@/components';
import type { RootStackScreenProps } from '@/navigation/types';
import { spacing } from '@/theme';
import { formatRupeesCompact } from '@/utils/format';

import { BillRow } from '../components/BillRow';
import { DocumentRow } from '../components/DocumentRow';
import { PaymentRow } from '../components/PaymentRow';
import { WorkOrderCard } from '../components/WorkOrderCard';
import { CONTRACT_TABS, type ContractTab } from '../constants/contracts';
import { useBills, usePayments, useWorkOrders } from '../hooks/useContracts';
import { contractStats } from '../utils/money';

type Props = RootStackScreenProps<'Contracts'>;

/** Work orders, agreements, bills and payments of the company (design 48). */
export function ContractsScreen({ navigation, route }: Props) {
  const { t } = useTranslation();
  const { companyId } = route.params;
  const [tab, setTab] = useState<ContractTab>(route.params.tab ?? 'workOrders');
  const workOrders = useWorkOrders(companyId);
  const bills = useBills(companyId);
  const payments = usePayments(companyId);

  const orders = workOrders.data ?? [];
  const stats = contractStats(orders);
  const loading =
    workOrders.isPending ||
    (tab === 'bills' && bills.isPending) ||
    (tab === 'payments' && payments.isPending);

  const openWorkOrder = (workOrderId: string) =>
    navigation.navigate('WorkOrder', { workOrderId, companyId });

  const renderTab = () => {
    switch (tab) {
      case 'workOrders':
        return orders.length > 0 ? (
          orders.map((order, index) => (
            <AnimatedListItem key={order.id} index={index}>
              <WorkOrderCard workOrder={order} onPress={() => openWorkOrder(order.id)} />
            </AnimatedListItem>
          ))
        ) : (
          <EmptyState icon={FileText} title={t('contracts.empty.workOrders')} />
        );
      case 'agreements': {
        const documents = orders.flatMap(order =>
          order.documents.map(document => ({ order, document })),
        );
        return documents.length > 0 ? (
          <Card>
            {documents.map(({ order, document }) => (
              <DocumentRow
                key={document.id}
                document={document}
                context={`${order.code} · ${order.vendor.name}`}
              />
            ))}
          </Card>
        ) : (
          <EmptyState icon={FileText} title={t('contracts.empty.agreements')} />
        );
      }
      case 'bills': {
        const list = bills.data ?? [];
        return list.length > 0 ? (
          list.map((bill, index) => (
            <AnimatedListItem key={bill.id} index={index}>
              <BillRow
                bill={bill}
                onPress={() =>
                  navigation.navigate('Billing', { companyId, billId: bill.id })
                }
              />
            </AnimatedListItem>
          ))
        ) : (
          <EmptyState icon={FileText} title={t('contracts.empty.bills')} />
        );
      }
      case 'payments': {
        const list = payments.data ?? [];
        return list.length > 0 ? (
          <Card>
            {list.map(payment => (
              <PaymentRow key={payment.id} payment={payment} />
            ))}
          </Card>
        ) : (
          <EmptyState icon={FileText} title={t('contracts.empty.payments')} />
        );
      }
    }
  };

  return (
    <Screen
      scroll
      edges={['bottom']}
      header={
        <AppHeader
          title={t('contracts.title')}
          subtitle={t('contracts.subtitle')}
          onBack={navigation.goBack}
        />
      }
      contentStyle={styles.content}
    >
      <SegmentedControl
        options={CONTRACT_TABS.map(key => ({
          value: key,
          label: t(`contracts.tabs.${key}`),
        }))}
        value={tab}
        onChange={setTab}
        accessibilityLabel={t('contracts.title')}
      />
      <View style={styles.stats}>
        <StatTile label={t('contracts.active')} value={String(stats.active)} />
        <StatTile
          label={t('contracts.awaitingSign')}
          value={String(stats.awaitingSign)}
        />
        <StatTile
          label={t('contracts.totalValue')}
          value={formatRupeesCompact(stats.totalValue)}
        />
      </View>
      {loading ? <SkeletonList /> : renderTab()}
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: spacing.md,
  },
  stats: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
});
