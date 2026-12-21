import { Pressable, StyleSheet, View } from 'react-native';

import { AppText, RadioMark } from '@/components';
import type { Language } from '@/i18n';
import { colors, radius, shadows, spacing } from '@/theme';

export interface LanguageTileProps {
  language: Language;
  selected: boolean;
  onPress: (language: Language) => void;
}

export function LanguageTile({ language, selected, onPress }: LanguageTileProps) {
  return (
    <Pressable
      onPress={() => onPress(language)}
      accessibilityRole="radio"
      accessibilityState={{ checked: selected }}
      accessibilityLabel={`${language.nativeName}, ${language.englishName}`}
      style={({ pressed }) => [
        styles.tile,
        selected && styles.selected,
        pressed && styles.pressed,
      ]}
    >
      <View style={styles.names}>
        <AppText
          variant="subheading"
          color={selected ? 'textOnPrimary' : 'textPrimary'}
          numberOfLines={1}
          style={language.rtl ? styles.rtl : null}
        >
          {language.nativeName}
        </AppText>
        <AppText variant="caption" color={selected ? 'textOnPrimary' : 'textMuted'}>
          {language.englishName}
        </AppText>
      </View>
      <RadioMark selected={selected} tone={selected ? 'accent' : 'primary'} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  tile: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    minHeight: 72,
    padding: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    ...shadows.card,
  },
  selected: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  pressed: {
    opacity: 0.85,
  },
  names: {
    flex: 1,
    gap: spacing.xxs,
  },
  rtl: {
    writingDirection: 'rtl',
  },
});
