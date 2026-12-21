import { Pressable, StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { spacing } from '@/theme';

import { AppText } from './AppText';

export interface SectionHeaderProps {
  title: string;
  /** Small grey text after the title, e.g. a count. */
  hint?: string;
  onSeeAll?: () => void;
}

export function SectionHeader({ title, hint, onSeeAll }: SectionHeaderProps) {
  const { t } = useTranslation();
  return (
    <View style={styles.row}>
      <AppText variant="subheading" style={styles.title} accessibilityRole="header">
        {title}
        {hint ? (
          <AppText variant="caption" color="textMuted">
            {`  ${hint}`}
          </AppText>
        ) : null}
      </AppText>
      {onSeeAll ? (
        <Pressable onPress={onSeeAll} hitSlop={8} accessibilityRole="button">
          <AppText variant="label" color="primary">
            {t('common.seeAll')}
          </AppText>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
  },
  title: {
    flex: 1,
  },
});
