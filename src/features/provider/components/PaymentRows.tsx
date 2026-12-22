import { Check } from 'lucide-react-native';
import { Pressable, StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { AppText, Avatar, IconTile } from '@/components';
import { colors, radius, spacing } from '@/theme';
import { formatShortDate } from '@/utils/date';
import { formatRupees } from '@/utils/format';

import type { Earning } from '../api/types';

export interface PendingPaymentRowProps {
  earning: Earning;
  onRemind: () => void;
  busy?: boolean;
}

/** An unpaid job with a Remind button (design screen 34). */
export function PendingPaymentRow({
  earning,
  onRemind,
  busy = false,
}: PendingPaymentRowProps) {
  const { t, i18n } = useTranslation();
  const reminded = earning.remindedOn !== null;

  return (
    <View style={styles.row}>
      <Avatar name={earning.customerName} size={40} />
      <View style={styles.text}>
        <AppText variant="bodyStrong" numberOfLines={1}>
          {earning.customerName}
        </AppText>
        <AppText variant="caption" color="textSecondary" numberOfLines={1}>
          {t('provider.pendingMeta', {
            work: earning.title,
            area: earning.area,
            date: formatShortDate(earning.dueDate, i18n.language),
          })}
        </AppText>
      </View>
      <View style={styles.end}>
        <AppText variant="bodyStrong">{formatRupees(earning.amount)}</AppText>
        <Pressable
          onPress={onRemind}
          disabled={reminded || busy}
          accessibilityRole="button"
          accessibilityLabel={
            reminded
              ? t('provider.remindedName', { name: earning.customerName })
              : t('provider.remindName', { name: earning.customerName })
          }
          accessibilityState={{ disabled: reminded || busy }}
          style={[styles.remind, reminded && styles.reminded]}
        >
          <AppText variant="tiny" color={reminded ? 'textSecondary' : 'success'}>
            {reminded ? t('provider.reminded') : t('provider.remind')}
          </AppText>
        </Pressable>
      </View>
    </View>
  );
}

/** A paid job in "Recently paid" (design screen 34). */
export function PaidRow({ earning }: { earning: Earning }) {
  const { t, i18n } = useTranslation();
  return (
    <View style={styles.row} accessible>
      <IconTile icon={Check} size={36} />
      <View style={styles.text}>
        <AppText variant="bodyStrong" numberOfLines={1}>
          {t('provider.paidTitle', { work: earning.title, area: earning.area })}
        </AppText>
        <AppText variant="caption" color="textSecondary">
          {t('provider.paidMeta', {
            name: earning.customerName,
            date: formatShortDate(earning.paidOn ?? earning.workDate, i18n.language),
          })}
        </AppText>
      </View>
      <AppText variant="bodyStrong" color="success">
        {formatRupees(earning.amount)}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.md,
  },
  text: {
    flex: 1,
    gap: spacing.xxs,
  },
  end: {
    alignItems: 'flex-end',
    gap: spacing.xs,
  },
  remind: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xxs,
    borderRadius: radius.sm,
    backgroundColor: colors.successSoft,
  },
  reminded: {
    backgroundColor: colors.background,
  },
});
