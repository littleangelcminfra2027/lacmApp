import { Pressable, StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { AppText } from '@/components';
import { colors, radius, spacing } from '@/theme';

import { JOB_TRADES, TRADE_ICONS, type JobTrade } from '../constants/trades';

export interface TradePickerProps {
  value: JobTrade;
  onChange: (trade: JobTrade) => void;
}

/** Three-column grid of work types at the top of "Post a job". */
export function TradePicker({ value, onChange }: TradePickerProps) {
  const { t } = useTranslation();

  return (
    <View style={styles.grid} accessibilityRole="radiogroup">
      {JOB_TRADES.map(trade => {
        const Icon = TRADE_ICONS[trade];
        const selected = trade === value;
        return (
          <Pressable
            key={trade}
            onPress={() => onChange(trade)}
            accessibilityRole="radio"
            accessibilityState={{ checked: selected }}
            style={[styles.tile, selected && styles.selected]}
          >
            <Icon size={24} color={colors.primary} strokeWidth={2} />
            <AppText variant="label" align="center" numberOfLines={2}>
              {t(`jobs.trades.${trade}`)}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  tile: {
    // Three tiles a row with two gaps between them.
    flexBasis: '31%',
    flexGrow: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    minHeight: 84,
    padding: spacing.sm,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  selected: {
    borderWidth: 2,
    borderColor: colors.primary,
    backgroundColor: colors.primarySoft,
  },
});
