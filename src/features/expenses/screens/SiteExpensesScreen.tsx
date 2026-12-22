import { Plus, ReceiptIndianRupee, Share2 } from 'lucide-react-native';
import { useState } from 'react';
import { ScrollView, Share, StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import {
  AppHeader,
  AppText,
  Button,
  Card,
  EmptyState,
  LoadingView,
  PeriodNavigator,
  Screen,
} from '@/components';
import type { RootStackScreenProps } from '@/navigation/types';
import { colors, spacing } from '@/theme';
import { formatShortDate, parseIsoDate, shiftMonth, toIsoDate } from '@/utils/date';
import { formatRupees } from '@/utils/format';

import { SpendingBreakdown } from '../components/SpendingBreakdown';
import { useSiteSpending } from '../hooks/useExpenses';
import { monthSpending } from '../utils/spending';

type Props = RootStackScreenProps<'SiteExpenses'>;

/** "Site expenses" (design screen 30): a month's spending on one site. */
export function SiteExpensesScreen({ navigation, route }: Props) {
  const { t, i18n } = useTranslation();
  const { siteId, siteName } = route.params;
  const thisMonth = shiftMonth(toIsoDate(new Date()), 0);
  const [month, setMonth] = useState(thisMonth);
  const { items, isPending, isError } = useSiteSpending(siteId);

  const monthLabel = parseIsoDate(month).toLocaleDateString(i18n.language, {
    month: 'long',
    year: 'numeric',
  });
  const spending = items ? monthSpending(items, month) : null;
  const addExpense = () => navigation.navigate('AddExpense', { siteId, siteName });

  const share = () => {
    if (!spending) {
      return;
    }
    const lines = [
      t('expenses.shareTitle', { site: siteName, month: monthLabel }),
      ...spending.groups.map(group =>
        t('expenses.shareLine', {
          group: t(`expenses.groups.${group.group}`),
          amount: formatRupees(group.amount),
        }),
      ),
      t('expenses.shareTotal', { amount: formatRupees(spending.total) }),
    ];
    Share.share({ message: lines.join('\n') }).catch(error =>
      console.warn('Could not open the share sheet', error),
    );
  };

  return (
    <Screen
      edges={['bottom']}
      header={
        <AppHeader
          title={t('expenses.title')}
          subtitle={siteName}
          onBack={navigation.goBack}
        />
      }
      footer={
        <View style={styles.buttons}>
          <Button
            title={t('expenses.add')}
            onPress={addExpense}
            icon={Plus}
            style={styles.flex}
          />
          <Button
            title={t('expenses.share')}
            onPress={share}
            variant="outline"
            icon={Share2}
            disabled={!spending}
            style={styles.flex}
          />
        </View>
      }
    >
      {isPending ? (
        <LoadingView />
      ) : isError || !spending ? (
        <EmptyState icon={ReceiptIndianRupee} title={t('errors.generic')} />
      ) : (
        <ScrollView contentContainerStyle={styles.content}>
          <PeriodNavigator
            label={monthLabel}
            onPrevious={() => setMonth(current => shiftMonth(current, -1))}
            onNext={() => setMonth(current => shiftMonth(current, 1))}
            nextDisabled={month >= thisMonth}
          />
          <SpendingBreakdown monthLabel={monthLabel} spending={spending} />

          <AppText variant="subheading" accessibilityRole="header">
            {t('expenses.recent')}
          </AppText>
          {spending.items.length === 0 ? (
            <AppText color="textSecondary">{t('expenses.emptyMonth')}</AppText>
          ) : (
            <Card style={styles.list}>
              {spending.items.map((item, index) => (
                <View
                  key={`${item.source}-${item.id}`}
                  style={[styles.row, index > 0 && styles.divider]}
                  accessible
                >
                  <View style={styles.flex}>
                    <AppText variant="bodyStrong" numberOfLines={1}>
                      {item.title}
                    </AppText>
                    <AppText variant="caption" color="textSecondary">
                      {t('expenses.itemMeta', {
                        date: formatShortDate(item.date, i18n.language),
                        type: t(`expenses.types.${item.type}`),
                      })}
                    </AppText>
                  </View>
                  <AppText variant="bodyStrong">{formatRupees(item.amount)}</AppText>
                </View>
              ))}
            </Card>
          )}
        </ScrollView>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    padding: spacing.lg,
    gap: spacing.md,
    paddingBottom: spacing.huge,
  },
  list: {
    paddingVertical: spacing.xs,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.md,
  },
  divider: {
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  buttons: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  flex: {
    flex: 1,
  },
});
