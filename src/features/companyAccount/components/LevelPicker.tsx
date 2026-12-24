import { ScrollView, StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { AppText, Chip } from '@/components';
import { OFFICER_LEVELS, type OfficerLevel } from '@/features/network';
import { spacing } from '@/theme';

export interface LevelPickerProps {
  value: OfficerLevel;
  onChange: (level: OfficerLevel) => void;
}

/** A sideways row of officer roles, from MD to site engineer. */
export function LevelPicker({ value, onChange }: LevelPickerProps) {
  const { t } = useTranslation();
  return (
    <View style={styles.wrap}>
      <AppText variant="label" color="textSecondary">
        {t('companySignup.designation')}
      </AppText>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.row}
      >
        {OFFICER_LEVELS.map(level => (
          <Chip
            key={level}
            label={t(`network.directory.levels.${level}.title`)}
            selected={value === level}
            onPress={() => onChange(level)}
          />
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: spacing.xs,
  },
  row: {
    gap: spacing.sm,
  },
});
