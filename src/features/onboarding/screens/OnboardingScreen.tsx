import { ChevronRight } from 'lucide-react-native';
import { useRef, useState } from 'react';
import {
  FlatList,
  Pressable,
  ScrollView,
  StyleSheet,
  useWindowDimensions,
  View,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
} from 'react-native';
import { useTranslation } from 'react-i18next';

import { AppText, Button, Logo, PageDots, Screen } from '@/components';
import type { RootStackScreenProps } from '@/navigation/types';
import { usePreferencesStore } from '@/store/preferencesStore';
import { colors, MAX_APP_WIDTH, spacing } from '@/theme';

import { SlideIllustration } from '../components/SlideIllustration';
import { ONBOARDING_SLIDES, type OnboardingSlide } from '../data/slides';
import { onboardingIllustrationHeight } from '../utils/layout';

type Props = RootStackScreenProps<'Onboarding'>;

/** Three intro slides (design screens 3 to 5). */
export function OnboardingScreen({ navigation }: Props) {
  const { t } = useTranslation();
  const { width: windowWidth, height: windowHeight } = useWindowDimensions();
  // Pages are as wide as the app column, which is narrower than a tablet's screen.
  const width = Math.min(windowWidth, MAX_APP_WIDTH);
  const illustrationHeight = onboardingIllustrationHeight(windowHeight);
  const completeOnboarding = usePreferencesStore(state => state.completeOnboarding);
  const listRef = useRef<FlatList<OnboardingSlide>>(null);
  const [index, setIndex] = useState(0);

  const isLast = index === ONBOARDING_SLIDES.length - 1;

  const finish = () => {
    navigation.navigate('Login');
    completeOnboarding();
  };

  const goTo = (nextIndex: number) => {
    listRef.current?.scrollToIndex({ index: nextIndex, animated: true });
    setIndex(nextIndex);
  };

  const handleScrollEnd = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    setIndex(Math.round(event.nativeEvent.contentOffset.x / width));
  };

  const renderSlide = ({ item }: { item: OnboardingSlide }) => {
    // Each page scrolls on its own in case very large text makes it taller than the screen.
    return (
      <ScrollView
        style={{ width }}
        contentContainerStyle={styles.slide}
        showsVerticalScrollIndicator={false}
        bounces={false}
      >
        <SlideIllustration
          primaryIcon={item.primaryIcon}
          secondaryIcon={item.secondaryIcon}
          badge={t(`onboarding.${item.key}.badge`)}
          height={illustrationHeight}
        />
        <View style={styles.copy}>
          <AppText variant="title" accessibilityRole="header">
            {t(`onboarding.${item.key}.title`)}
          </AppText>
          <AppText color="textSecondary">{t(`onboarding.${item.key}.body`)}</AppText>
        </View>
      </ScrollView>
    );
  };

  return (
    <Screen
      backgroundColor={colors.surface}
      footer={
        <View style={styles.footer}>
          {index > 0 ? (
            <Button
              title={t('common.back')}
              variant="secondary"
              onPress={() => goTo(index - 1)}
              style={styles.backButton}
            />
          ) : null}
          <Button
            title={isLast ? t('common.start') : t('common.next')}
            icon={ChevronRight}
            onPress={isLast ? finish : () => goTo(index + 1)}
            style={styles.nextButton}
          />
        </View>
      }
    >
      <View style={styles.topBar}>
        <View style={styles.brand}>
          <Logo size="sm" />
          <AppText variant="bodyStrong" color="primary">
            {t('common.appName')}
          </AppText>
        </View>
        <Pressable onPress={finish} hitSlop={12} accessibilityRole="button">
          <AppText variant="bodyStrong" color="textSecondary">
            {t('common.skip')}
          </AppText>
        </Pressable>
      </View>

      <FlatList
        ref={listRef}
        data={ONBOARDING_SLIDES}
        keyExtractor={item => item.key}
        renderItem={renderSlide}
        horizontal
        pagingEnabled
        bounces={false}
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={handleScrollEnd}
        getItemLayout={(_, itemIndex) => ({
          length: width,
          offset: width * itemIndex,
          index: itemIndex,
        })}
      />

      <View style={styles.dots}>
        <PageDots count={ONBOARDING_SLIDES.length} activeIndex={index} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
  },
  brand: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  slide: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    gap: spacing.xxl,
  },
  copy: {
    gap: spacing.sm,
  },
  dots: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.sm,
  },
  footer: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  backButton: {
    flex: 1,
  },
  nextButton: {
    flex: 2.5,
  },
});
