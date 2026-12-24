import { useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import {
  AppHeader,
  AppText,
  Button,
  Card,
  Chip,
  RangeSlider,
  Screen,
  SwitchRow,
} from '@/components';
import { useWorkerSearch, useWorkerSkills } from '@/features/workers';
import type { RootStackScreenProps } from '@/navigation/types';
import { spacing } from '@/theme';
import { formatRupees } from '@/utils/format';

import {
  DAILY_RATE_BOUNDS,
  DAILY_RATE_STEP,
  DISTANCE_OPTIONS_KM,
  NO_FILTERS,
  RATING_OPTIONS,
  type SearchFilters,
} from '../constants/filters';
import { useSearchFiltersStore } from '../store/searchFiltersStore';

type Props = RootStackScreenProps<'SearchFilters'>;

/** The language behind the "Speaks Hindi" switch. */
const PREFERRED_LANGUAGE = 'hi';

/**
 * All worker search filters (design 54). Changes stay on this screen until
 * "Show" is pressed, and the button counts the matches as they change.
 */
export function SearchFiltersScreen({ navigation, route }: Props) {
  const { t } = useTranslation();
  const saved = useSearchFiltersStore(state => state.filters);
  const setFilters = useSearchFiltersStore(state => state.setFilters);
  const [draft, setDraft] = useState<SearchFilters>(saved);
  const { data: skills = [] } = useWorkerSkills();
  const { data: matches } = useWorkerSearch({ ...draft, query: route.params.query });

  const update = (changes: Partial<SearchFilters>) => setDraft({ ...draft, ...changes });
  const toggleSkill = (skill: string) =>
    update({
      skills: draft.skills.includes(skill)
        ? draft.skills.filter(item => item !== skill)
        : [...draft.skills, skill],
    });
  const apply = () => {
    setFilters(draft);
    navigation.goBack();
  };

  return (
    <Screen
      scroll
      edges={['bottom']}
      header={
        <AppHeader
          title={t('search.filters')}
          onBack={navigation.goBack}
          right={
            <Pressable
              onPress={() => setDraft(NO_FILTERS)}
              accessibilityRole="button"
              hitSlop={spacing.sm}
            >
              <AppText variant="label" color="textOnPrimary">
                {t('search.clear')}
              </AppText>
            </Pressable>
          }
        />
      }
      footer={
        <Button
          title={
            matches
              ? t('search.showResults', { count: matches.length })
              : t('search.showWorkers')
          }
          onPress={apply}
        />
      }
      contentStyle={styles.content}
    >
      <Section title={t('search.distance')}>
        {DISTANCE_OPTIONS_KM.map(km => (
          <Chip
            key={km ?? 'any'}
            label={km === null ? t('search.any') : t('search.filterWithin', { km })}
            selected={draft.maxDistanceKm === km}
            onPress={() => update({ maxDistanceKm: km })}
          />
        ))}
      </Section>

      <Section title={t('search.skill')}>
        {skills.map(skill => (
          <Chip
            key={skill}
            label={skill}
            selected={draft.skills.includes(skill)}
            onPress={() => toggleSkill(skill)}
          />
        ))}
      </Section>

      <Section title={t('search.rating')}>
        {RATING_OPTIONS.map(rating => (
          <Chip
            key={rating ?? 'any'}
            label={
              rating === null ? t('search.any') : t('search.ratingAndUp', { rating })
            }
            selected={draft.minRating === rating}
            onPress={() => update({ minRating: rating })}
          />
        ))}
      </Section>

      <View style={styles.section}>
        <AppText variant="subheading" accessibilityRole="header">
          {t('search.dailyRate')}
        </AppText>
        <Card>
          <RangeSlider
            bounds={DAILY_RATE_BOUNDS}
            step={DAILY_RATE_STEP}
            value={draft.dailyRate ?? DAILY_RATE_BOUNDS}
            onChange={range =>
              update({
                dailyRate:
                  range.min === DAILY_RATE_BOUNDS.min &&
                  range.max === DAILY_RATE_BOUNDS.max
                    ? null
                    : range,
              })
            }
            formatValue={formatRupees}
            minLabel={t('search.lowestRate')}
            maxLabel={t('search.highestRate')}
          />
        </Card>
      </View>

      <View style={styles.section}>
        <AppText variant="subheading" accessibilityRole="header">
          {t('search.more')}
        </AppText>
        <Card style={styles.switches}>
          <SwitchRow
            title={t('search.verifiedOnly')}
            hint={t('search.verifiedHint')}
            value={draft.verifiedOnly}
            onChange={verifiedOnly => update({ verifiedOnly })}
          />
          <SwitchRow
            title={t('search.filterAvailable')}
            hint={t('search.availableHint')}
            value={draft.availableTodayOnly}
            onChange={availableTodayOnly => update({ availableTodayOnly })}
          />
          <SwitchRow
            title={t('search.speaksHindi')}
            hint={t('search.languageHint')}
            value={draft.language === PREFERRED_LANGUAGE}
            onChange={on => update({ language: on ? PREFERRED_LANGUAGE : null })}
          />
        </Card>
      </View>
    </Screen>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <View style={styles.section}>
      <AppText variant="subheading" accessibilityRole="header">
        {title}
      </AppText>
      <View style={styles.chips}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: spacing.xl,
  },
  section: {
    gap: spacing.sm,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  switches: {
    gap: spacing.lg,
  },
});
