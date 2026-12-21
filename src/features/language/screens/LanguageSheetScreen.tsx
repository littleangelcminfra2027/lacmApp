import { ChevronRight, Globe } from 'lucide-react-native';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';

import { AppText, Button, IconTile } from '@/components';
import { getLanguage, LANGUAGES, type LanguageCode } from '@/i18n';
import type { RootStackScreenProps } from '@/navigation/types';
import { colors, radius, spacing } from '@/theme';

import { useAppLanguage } from '../hooks/useAppLanguage';

type Props = RootStackScreenProps<'LanguageSheet'>;

/** The most spoken languages, shown for one-tap switching. */
const QUICK_LANGUAGES: readonly LanguageCode[] = [
  'en',
  'hi',
  'bn',
  'mr',
  'gu',
  'ta',
  'te',
  'kn',
  'pa',
];

export function LanguageSheetScreen({ navigation }: Props) {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const { languageCode, setLanguage } = useAppLanguage();

  const openFullList = () => {
    navigation.goBack();
    navigation.navigate('Language', { mode: 'settings' });
  };

  return (
    <View style={styles.backdrop}>
      <Pressable
        style={StyleSheet.absoluteFill}
        onPress={navigation.goBack}
        accessibilityRole="button"
        accessibilityLabel={t('common.cancel')}
      />
      <View style={[styles.sheet, { paddingBottom: insets.bottom + spacing.lg }]}>
        <View style={styles.handle} />
        <View style={styles.titleRow}>
          <IconTile icon={Globe} size={36} />
          <View style={styles.titles}>
            <AppText variant="subheading" accessibilityRole="header">
              {t('language.sheetTitle')}
            </AppText>
            <AppText variant="caption" color="textSecondary">
              {t('language.sheetSubtitle')}
            </AppText>
          </View>
        </View>

        <View style={styles.grid}>
          {QUICK_LANGUAGES.map(code => {
            const language = getLanguage(code);
            const selected = code === languageCode;
            return (
              <Pressable
                key={code}
                onPress={() => setLanguage(code)}
                accessibilityRole="radio"
                accessibilityState={{ checked: selected }}
                accessibilityLabel={language.englishName}
                style={[styles.option, selected && styles.optionSelected]}
              >
                <AppText variant="bodyStrong" numberOfLines={1}>
                  {language.nativeName}
                </AppText>
                <AppText variant="tiny" color="textMuted">
                  {language.englishName}
                </AppText>
              </Pressable>
            );
          })}
        </View>

        <Pressable
          onPress={openFullList}
          style={styles.seeAll}
          accessibilityRole="button"
        >
          <AppText variant="label" color="primary">
            {t('language.seeAll', { count: LANGUAGES.length })}
          </AppText>
          <ChevronRight size={16} color={colors.primary} />
        </Pressable>

        <Button title={t('common.done')} onPress={navigation.goBack} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: colors.overlay,
  },
  sheet: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    gap: spacing.lg,
  },
  handle: {
    alignSelf: 'center',
    width: 40,
    height: 4,
    borderRadius: radius.pill,
    backgroundColor: colors.borderStrong,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  titles: {
    flex: 1,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  option: {
    width: '31%',
    flexGrow: 1,
    alignItems: 'center',
    paddingVertical: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    gap: spacing.xxs,
  },
  optionSelected: {
    borderColor: colors.primary,
    borderWidth: 2,
    backgroundColor: colors.primarySoft,
  },
  seeAll: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: spacing.md,
    borderRadius: radius.md,
    backgroundColor: colors.background,
  },
});
