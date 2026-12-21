import { Globe } from 'lucide-react-native';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';

import { AppText, Button, GradientView, Logo } from '@/components';
import { useAppLanguage } from '@/features/language';
import { getLanguage, LANGUAGES, type LanguageCode } from '@/i18n';
import type { RootStackScreenProps } from '@/navigation/types';
import { colors, gradients, radius, spacing } from '@/theme';

import { FeatureTicker } from '../components/FeatureTicker';

type Props = RootStackScreenProps<'Welcome'>;

const QUICK_PICKS: readonly LanguageCode[] = ['en', 'hi'];

/** First screen of the app (design screen 1, "Splash"). */
export function WelcomeScreen({ navigation }: Props) {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const { languageCode, setLanguage } = useAppLanguage();
  const moreCount = LANGUAGES.length - QUICK_PICKS.length;

  const handleGetStarted = () => {
    // Saves the default choice too, so the app remembers it on the next launch.
    setLanguage(languageCode);
    navigation.navigate('Onboarding');
  };

  return (
    <GradientView
      colors={gradients.primary}
      direction="vertical"
      style={[
        styles.container,
        {
          paddingTop: insets.top + spacing.xxxl,
          paddingBottom: insets.bottom + spacing.lg,
        },
      ]}
    >
      <View style={styles.brand}>
        <Logo size="lg" framed />
        <AppText variant="label" style={styles.company} align="center">
          {t('common.companyName').toUpperCase()}
        </AppText>
        <AppText variant="heading" color="textOnPrimary" align="center">
          {t('splash.tagline')}
        </AppText>
        <AppText
          variant="caption"
          color="textOnPrimary"
          align="center"
          style={styles.muted}
        >
          {t('splash.subTagline')}
        </AppText>
      </View>

      <View style={styles.bottom}>
        <FeatureTicker />

        <AppText
          variant="caption"
          color="textOnPrimary"
          align="center"
          style={styles.muted}
        >
          {t('splash.chooseLanguage')}
        </AppText>
        <View style={styles.languageRow}>
          {QUICK_PICKS.map(code => {
            const selected = code === languageCode;
            return (
              <Pressable
                key={code}
                onPress={() => setLanguage(code)}
                accessibilityRole="radio"
                accessibilityState={{ checked: selected }}
                style={[styles.languageButton, selected && styles.languageSelected]}
              >
                <AppText
                  variant="bodyStrong"
                  color={selected ? 'primary' : 'textOnPrimary'}
                >
                  {getLanguage(code).nativeName}
                </AppText>
              </Pressable>
            );
          })}
          <Pressable
            onPress={() => navigation.navigate('Language', { mode: 'onboarding' })}
            accessibilityRole="button"
            style={styles.languageButton}
          >
            <Globe size={16} color={colors.textOnPrimary} />
            <AppText variant="label" color="textOnPrimary">
              {t('splash.moreLanguages', { count: moreCount })}
            </AppText>
          </Pressable>
        </View>

        <Button
          title={t('splash.getStarted')}
          variant="accent"
          onPress={handleGetStarted}
        />
      </View>
    </GradientView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: spacing.xl,
    justifyContent: 'space-between',
  },
  brand: {
    alignItems: 'center',
    gap: spacing.sm,
  },
  company: {
    marginTop: spacing.lg,
    color: colors.accentMuted,
    letterSpacing: 0.5,
  },
  muted: {
    opacity: 0.85,
  },
  bottom: {
    gap: spacing.md,
  },
  languageRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  languageButton: {
    flex: 1,
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.45)',
  },
  languageSelected: {
    backgroundColor: colors.surface,
    borderColor: colors.accent,
    borderWidth: 2,
  },
});
