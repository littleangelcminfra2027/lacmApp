import { Check, Download, FileText, Users } from 'lucide-react-native';
import { Linking, StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import {
  AppHeader,
  AppText,
  Badge,
  Button,
  Card,
  DoneView,
  EmptyState,
  LoadingView,
  Screen,
  SectionHeader,
} from '@/components';
import type { RootStackScreenProps } from '@/navigation/types';
import { colors, radius, spacing } from '@/theme';
import { formatShortDate } from '@/utils/date';
import { formatRupees } from '@/utils/format';

import type { Bill } from '../api/types';
import { MoneyRow } from '../components/MoneyRow';
import { PaymentRow } from '../components/PaymentRow';
import { GST_ON_FEE_PERCENT, LACM_FEE_PERCENT } from '../constants/contracts';
import { useApproveBill, useBills, usePayments } from '../hooks/useContracts';
import { billTotals, moneySplit } from '../utils/money';

type Props = RootStackScreenProps<'Billing'>;

/** Recent payments shown under a bill. */
const RECENT_PAYMENTS = 3;

/**
 * A vendor's GST invoice, how its money moves and approving it (designs 49
 * and 79). Without a bill id it opens the bill due soonest.
 */
export function BillingScreen({ navigation, route }: Props) {
  const { t, i18n } = useTranslation();
  const { companyId, billId } = route.params;
  const { data: bills, isPending } = useBills(companyId);
  const { data: payments } = usePayments(companyId);
  const approve = useApproveBill();

  const backToContracts = () =>
    navigation.navigate('Contracts', { companyId, tab: 'bills' });

  if (isPending) {
    return <LoadingView />;
  }
  const bill = billId
    ? bills?.find(item => item.id === billId)
    : bills?.find(item => item.status === 'pending');

  if (approve.isSuccess && bill) {
    const date = formatShortDate(bill.dueOn, i18n.language);
    return (
      <DoneView
        title={t('contracts.approvedTitle')}
        body={t('contracts.approvedBody', { vendor: bill.vendorName, date })}
        details={[
          { label: t('contracts.invoice'), value: bill.number },
          { label: t('contracts.amount'), value: formatRupees(billTotals(bill).total) },
          { label: t('contracts.payBy'), value: date },
        ]}
        primaryAction={{
          title: t('contracts.backToContracts'),
          onPress: backToContracts,
        }}
      />
    );
  }

  const header = (
    <AppHeader
      title={t('contracts.billingTitle')}
      subtitle={
        bill ? t('contracts.gstInvoiceFor', { code: bill.workOrderCode }) : undefined
      }
      onBack={navigation.goBack}
    />
  );

  if (!bill) {
    return (
      <Screen edges={['bottom']} header={header}>
        <EmptyState
          icon={FileText}
          title={t('contracts.noBillsWaiting')}
          actionLabel={t('contracts.backToContracts')}
          onAction={backToContracts}
        />
      </Screen>
    );
  }

  const { pdfUrl } = bill;

  return (
    <Screen
      scroll
      edges={['bottom']}
      header={header}
      footer={
        <>
          {approve.isError ? (
            <AppText variant="caption" color="danger" align="center">
              {t('contracts.approveFailed')}
            </AppText>
          ) : null}
          <View style={styles.actions}>
            {pdfUrl ? (
              <View style={styles.flex}>
                <Button
                  title={t('contracts.invoicePdf')}
                  icon={Download}
                  variant="outline"
                  onPress={() => Linking.openURL(pdfUrl)}
                />
              </View>
            ) : null}
            {bill.status === 'pending' ? (
              <View style={styles.flex}>
                <Button
                  title={t('contracts.approveBill')}
                  icon={Check}
                  onPress={() => approve.mutate(bill.id)}
                  loading={approve.isPending}
                />
              </View>
            ) : null}
          </View>
        </>
      }
      contentStyle={styles.content}
    >
      <InvoiceCard bill={bill} />
      <MoneyMoves bill={bill} />

      <Card style={styles.note}>
        <Users size={18} color={colors.primary} />
        <AppText variant="caption" style={styles.flex}>
          {t('contracts.wagesNote')}
        </AppText>
      </Card>

      {payments && payments.length > 0 ? (
        <View style={styles.section}>
          <SectionHeader title={t('contracts.recentPayments')} />
          <Card>
            {payments.slice(0, RECENT_PAYMENTS).map(payment => (
              <PaymentRow key={payment.id} payment={payment} />
            ))}
          </Card>
        </View>
      ) : null}
    </Screen>
  );
}

function InvoiceCard({ bill }: { bill: Bill }) {
  const { t, i18n } = useTranslation();
  const totals = billTotals(bill);
  const state =
    bill.status === 'pending'
      ? t('contracts.dueOn', { date: formatShortDate(bill.dueOn, i18n.language) })
      : t(`contracts.billStatus.${bill.status}`);

  return (
    <Card style={styles.invoice}>
      <View style={styles.invoiceTop}>
        <View style={styles.flex}>
          <AppText variant="caption" color="textSecondary">
            {t('contracts.taxInvoice', { number: bill.number })}
          </AppText>
          <AppText variant="subheading">{bill.vendorName}</AppText>
          <AppText variant="caption" color="textSecondary">
            {t('contracts.billedTo', { company: bill.billedTo })}
          </AppText>
        </View>
        <Badge label={state} tone={bill.status === 'pending' ? 'accent' : 'success'} />
      </View>
      <View style={styles.divider} />
      {bill.lines.map(line => (
        <MoneyRow
          key={line.label}
          label={line.label}
          value={formatRupees(line.amountRupees)}
        />
      ))}
      {totals.taxes.map(tax => (
        <MoneyRow
          key={tax.kind}
          label={t(`contracts.taxes.${tax.kind}`, { percent: tax.percent })}
          value={formatRupees(tax.amount)}
        />
      ))}
      <View style={styles.divider} />
      <MoneyRow
        label={t('contracts.invoiceTotal')}
        value={formatRupees(totals.total)}
        strong
      />
    </Card>
  );
}

function MoneyMoves({ bill }: { bill: Bill }) {
  const { t } = useTranslation();
  const split = moneySplit(bill);
  return (
    <View style={styles.section}>
      <SectionHeader title={t('contracts.howMoneyMoves')} />
      <Card>
        <MoneyRow
          label={t('contracts.companyPays')}
          value={formatRupees(split.companyPays)}
        />
        <MoneyRow
          label={t('contracts.lacmFee', { percent: LACM_FEE_PERCENT })}
          value={`− ${formatRupees(split.lacmFee)}`}
        />
        <MoneyRow
          label={t('contracts.gstOnFee', { percent: GST_ON_FEE_PERCENT })}
          value={`− ${formatRupees(split.gstOnFee)}`}
        />
        <View style={styles.divider} />
        <MoneyRow
          label={t('contracts.vendorReceives')}
          value={formatRupees(split.vendorReceives)}
          strong
          positive
        />
      </Card>
    </View>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: spacing.xl,
  },
  flex: {
    flex: 1,
  },
  section: {
    gap: spacing.sm,
  },
  invoice: {
    gap: spacing.xs,
  },
  invoiceTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.md,
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    marginVertical: spacing.sm,
    backgroundColor: colors.border,
  },
  note: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
    backgroundColor: colors.primarySoft,
    borderRadius: radius.md,
  },
  actions: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
});
