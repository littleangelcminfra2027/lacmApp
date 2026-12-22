import { useNavigation } from '@react-navigation/native';
import { Globe } from 'lucide-react-native';
import { Pressable, StyleSheet } from 'react-native';
import { useTranslation } from 'react-i18next';

import { AppText } from '@/components';
import { colors, radius, spacing } from '@/theme';

import { useAppLanguage } from '../hooks/useAppLanguage';

export interface LanguagePillProps {
  /** Show the full language name instead of the short code. */
  showName?: boolean;
}

/** Globe button on green headers that opens the quick language sheet. */
export function LanguagePill({ showName = false }: LanguagePillProps) {
  const navigation = useNavigation();
  const { t } = useTranslation();
  const { language } = useAppLanguage();
  const label = showName ? language.nativeName : language.code.toUpperCase();

  return (
    <Pressable
      onPress={() => navigation.navigate('LanguageSheet')}
      accessibilityRole="button"
      accessibilityLabel={t('language.sheetTitle')}
      hitSlop={8}
      style={({ pressed }) => [styles.pill, pressed && styles.pressed]}
    >
      <Globe size={16} color={colors.textOnPrimary} />
      <AppText variant="label" color="textOnPrimary">
        {label}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 2,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.4)',
    backgroundColor: 'rgba(255,255,255,0.12)',
  },
  pressed: {
    opacity: 0.8,
  },
});
