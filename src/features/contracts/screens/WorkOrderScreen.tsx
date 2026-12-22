import { FileText, MessageCircle } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import {
  AppHeader,
  AppText,
  Button,
  Card,
  EmptyState,
  LoadingView,
  Screen,
  SectionHeader,
} from '@/components';
import type { RootStackScreenProps } from '@/navigation/types';
import { spacing } from '@/theme';
import { formatShortDate } from '@/utils/date';
import { formatRupees, formatRupeesCompact } from '@/utils/format';

import type { WorkOrder } from '../api/types';
import { DocumentRow } from '../components/DocumentRow';
import { ProgressStep, type ProgressStepState } from '../components/ProgressStep';
import { WorkOrderStatusBadge } from '../components/WorkOrderStatusBadge';
import { WORK_ORDER_STEPS, type WorkOrderStep } from '../constants/contracts';
import { useBills, useWorkOrder } from '../hooks/useContracts';

type Props = RootStackScreenProps<'WorkOrder'>;

/** One work order: terms, progress, documents and its bill (design 67). */
export function WorkOrderScreen({ navigation, route }: Props) {
  const { t, i18n } = useTranslation();
  const { workOrderId, companyId } = route.params;
  const { data: workOrder, isPending } = useWorkOrder(workOrderId);
  const { data: bills } = useBills(companyId);

  if (isPending) {
    return <LoadingView />;
  }
  if (!workOrder) {
    return (
      <Screen edges={['bottom']} header={<AppHeader onBack={navigation.goBack} />}>
        <EmptyState icon={FileText} title={t('contracts.workOrderNotFound')} />
      </Screen>
    );
  }

  /** How a progress step reads: done, waiting on the company, or not reached yet. */
  const stepView = (
    step: WorkOrderStep,
  ): { title: string; detail?: string; state: ProgressStepState } => {
    const title = t(`contracts.steps.${step}`);
    const event = workOrder.events.find(item => item.step === step);
    if (!event) {
      return { title, state: 'todo' };
    }
    const date = formatShortDate(event.on, i18n.language);
    if (step === 'billRaised') {
      const bill = bills?.find(item => item.number === event.by);
      const waiting = bill?.status === 'pending';
      return {
        title,
        detail: t(waiting ? 'contracts.billWaiting' : 'contracts.billDone', {
          number: event.by,
          date,
        }),
        state: waiting ? 'waiting' : 'done',
      };
    }
    return {
      title,
      detail: t('contracts.stepBy', { date, by: event.by }),
      state: 'done',
    };
  };

  const pendingBill = bills?.find(
    bill => bill.workOrderId === workOrder.id && bill.status === 'pending',
  );

  return (
    <Screen
      scroll
      edges={['bottom']}
      header={
        <AppHeader
          title={workOrder.code}
          subtitle={t('contracts.workOrderOf', { project: workOrder.projectName })}
          onBack={navigation.goBack}
        />
      }
      footer={
        <>
          {pendingBill ? (
            <Button
              title={t('contracts.reviewBill', { number: pendingBill.number })}
              onPress={() =>
                navigation.navigate('Billing', { companyId, billId: pendingBill.id })
              }
            />
          ) : null}
          <Button
            title={t('contracts.chatWithVendor')}
            icon={MessageCircle}
            variant="outline"
            onPress={() => navigation.navigate('Chat', { peer: workOrder.vendor })}
          />
        </>
      }
      contentStyle={styles.content}
    >
      <TermsCard workOrder={workOrder} />

      <View style={styles.section}>
        <SectionHeader title={t('contracts.progress')} />
        <Card>
          {WORK_ORDER_STEPS.map((step, index) => (
            <ProgressStep
              key={step}
              {...stepView(step)}
              connected={index < WORK_ORDER_STEPS.length - 1}
            />
          ))}
        </Card>
      </View>

      {workOrder.documents.length > 0 ? (
        <View style={styles.section}>
          <SectionHeader title={t('contracts.documents')} />
          <Card>
            {workOrder.documents.map(document => (
              <DocumentRow key={document.id} document={document} />
            ))}
          </Card>
        </View>
      ) : null}
    </Screen>
  );
}

function TermsCard({ workOrder }: { workOrder: WorkOrder }) {
  const { t, i18n } = useTranslation();
  const facts = [
    {
      label: t('contracts.rate'),
      value: t('contracts.rateEach', {
        rate: formatRupees(workOrder.rateRupees),
        unit: t(`network.rateUnits.${workOrder.rateUnit}`),
      }),
    },
    { label: t('contracts.value'), value: formatRupeesCompact(workOrder.valueRupees) },
    {
      label: t('contracts.period'),
      value: t('contracts.periodRange', {
        from: formatShortDate(workOrder.startsOn, i18n.language),
        to: formatShortDate(workOrder.endsOn, i18n.language),
      }),
    },
    {
      label: t('contracts.paymentTerms'),
      value: t('contracts.paymentDays', { count: workOrder.paymentDays }),
    },
  ];

  return (
    <Card style={styles.terms}>
      <View style={styles.titleRow}>
        <View style={styles.flex}>
          <AppText variant="subheading">{workOrder.title}</AppText>
          <AppText variant="caption" color="textSecondary">
            {`${workOrder.vendor.name} · ${workOrder.terms}`}
          </AppText>
        </View>
        <WorkOrderStatusBadge status={workOrder.status} />
      </View>
      <View style={styles.facts}>
        {facts.map(fact => (
          <View key={fact.label} style={styles.fact}>
            <AppText variant="caption" color="textSecondary">
              {fact.label}
            </AppText>
            <AppText variant="bodyStrong">{fact.value}</AppText>
          </View>
        ))}
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: spacing.xl,
  },
  section: {
    gap: spacing.sm,
  },
  terms: {
    gap: spacing.md,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.md,
  },
  flex: {
    flex: 1,
  },
  facts: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    rowGap: spacing.md,
  },
  fact: {
    width: '50%',
    paddingRight: spacing.sm,
    gap: spacing.xxs,
  },
});
