import { ChevronRight } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { AppText, Card, IconTile } from '@/components';
import { colors, spacing } from '@/theme';

import { CATEGORY_ICONS, type PurchaseCategory } from '../constants/purchases';

export interface MaterialResultCardProps {
  category: PurchaseCategory;
  onPress: () => void;
}

/** A material found on Search; opens the quote request for it. */
export function MaterialResultCard({ category, onPress }: MaterialResultCardProps) {
  const { t } = useTranslation();
  const name = t(`products.${category}`);
  return (
    <Card onPress={onPress} accessibilityLabel={name} style={styles.card}>
      <IconTile icon={CATEGORY_ICONS[category]} tone="accent" size={52} />
      <View style={styles.body}>
        <AppText variant="bodyStrong">{name}</AppText>
        <AppText variant="caption" color="textSecondary">
          {t('purchases.requestTitle')}
        </AppText>
      </View>
      <ChevronRight size={20} color={colors.textMuted} />
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  body: {
    flex: 1,
    gap: spacing.xxs,
  },
});
