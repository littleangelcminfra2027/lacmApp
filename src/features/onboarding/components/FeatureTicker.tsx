import { ClipboardList, Hammer, HardHat, type LucideIcon } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { AppText, IconTile, PageDots } from '@/components';
import { radius, spacing } from '@/theme';

const FEATURES: readonly { key: 'companies' | 'workers' | 'sites'; icon: LucideIcon }[] =
  [
    { key: 'companies', icon: Hammer },
    { key: 'workers', icon: HardHat },
    { key: 'sites', icon: ClipboardList },
  ];

const ROTATE_EVERY_MS = 3500;

/** Glass card on the welcome screen that cycles through what the app does. */
export function FeatureTicker() {
  const { t } = useTranslation();
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(
      () => setIndex(value => (value + 1) % FEATURES.length),
      ROTATE_EVERY_MS,
    );
    return () => clearInterval(timer);
  }, []);

  const feature = FEATURES[index]!;

  return (
    <View style={styles.card} accessibilityLiveRegion="polite">
      <View style={styles.row}>
        <IconTile icon={feature.icon} tone="solidAccent" size={40} />
        <View style={styles.text}>
          <AppText variant="bodyStrong" color="textOnPrimary">
            {t(`splash.features.${feature.key}.title`)}
          </AppText>
          <AppText variant="caption" color="textOnPrimary" style={styles.body}>
            {t(`splash.features.${feature.key}.body`)}
          </AppText>
        </View>
      </View>
      <View style={styles.dots}>
        <PageDots count={FEATURES.length} activeIndex={index} light />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: spacing.lg,
    borderRadius: radius.lg,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.18)',
    gap: spacing.md,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  text: {
    flex: 1,
  },
  body: {
    opacity: 0.85,
  },
  dots: {
    alignItems: 'center',
  },
});
