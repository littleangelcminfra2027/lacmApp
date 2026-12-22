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
import { spacing } from '@/theme';
import { formatRupeesCompact } from '@/utils/format';

import { CONTRACT_TABS, type ContractTab } from '../constants/contracts';
import { useBills, usePayments, useWorkOrders } from '../hooks/useContracts';
import { contractStats } from '../utils/money';

import { BillRow } from './BillRow';
import { DocumentRow } from './DocumentRow';
import { PaymentRow } from './PaymentRow';
import { WorkOrderCard } from './WorkOrderCard';

export interface ContractsViewProps {
  companyId: string;
  initialTab?: ContractTab;
  /** Shown as a back arrow; left out when Contracts is a tab. */
  onBack?: () => void;
  onOpenWorkOrder: (workOrderId: string) => void;
  onOpenBill: (billId: string) => void;
}

/**
 * Work orders, agreements, bills and payments of the company (design 48).
 * Used as a screen from the dashboard and as the company's Contracts tab.
 */
export function ContractsView({
  companyId,
  initialTab = 'workOrders',
  onBack,
  onOpenWorkOrder,
  onOpenBill,
}: ContractsViewProps) {
  const { t } = useTranslation();
  const [tab, setTab] = useState<ContractTab>(initialTab);
  const workOrders = useWorkOrders(companyId);
  const bills = useBills(companyId);
  const payments = usePayments(companyId);

  const orders = workOrders.data ?? [];
  const stats = contractStats(orders);
  const loading =
    workOrders.isPending ||
    (tab === 'bills' && bills.isPending) ||
    (tab === 'payments' && payments.isPending);

  const renderTab = () => {
    switch (tab) {
      case 'workOrders':
        return orders.length > 0 ? (
          orders.map((order, index) => (
            <AnimatedListItem key={order.id} index={index}>
              <WorkOrderCard
                workOrder={order}
                onPress={() => onOpenWorkOrder(order.id)}
              />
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
              <BillRow bill={bill} onPress={() => onOpenBill(bill.id)} />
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
      edges={onBack ? ['bottom'] : []}
      header={
        <AppHeader
          title={t('contracts.title')}
          subtitle={t('contracts.subtitle')}
          onBack={onBack}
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
