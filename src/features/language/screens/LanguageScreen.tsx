import { ChevronRight, MapPin, Search } from 'lucide-react-native';
import { useMemo, useState } from 'react';
import { FlatList, StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { AppHeader, AppText, Button, Logo, Screen, TextField } from '@/components';
import { getLanguage, type Language, type LanguageCode } from '@/i18n';
import { useHindiHint } from '@/i18n/useHindiHint';
import type { RootStackScreenProps } from '@/navigation/types';
import { colors, spacing } from '@/theme';

import { LanguageTile } from '../components/LanguageTile';
import { useAppLanguage } from '../hooks/useAppLanguage';
import {
  filterLanguages,
  getSuggestedLanguageCodes,
  splitSuggested,
} from '../utils/filterLanguages';

type Props = RootStackScreenProps<'Language'>;

export function LanguageScreen({ navigation, route }: Props) {
  const { t } = useTranslation();
  const hindiHint = useHindiHint();
  const { languageCode, setLanguage } = useAppLanguage();
  const [selectedCode, setSelectedCode] = useState<LanguageCode>(languageCode);
  const [query, setQuery] = useState('');

  const { suggested, others } = useMemo(
    () => splitSuggested(getSuggestedLanguageCodes()),
    [],
  );
  const visibleOthers = useMemo(() => filterLanguages(others, query), [others, query]);
  const visibleSuggested = useMemo(
    () => filterLanguages(suggested, query),
    [suggested, query],
  );
  const selectedLanguage = getLanguage(selectedCode);

  const handleSelect = (language: Language) => setSelectedCode(language.code);

  const handleContinue = () => {
    setLanguage(selectedCode);
    if (route.params.mode === 'onboarding') {
      navigation.navigate('Onboarding');
    } else {
      navigation.goBack();
    }
  };

  const renderTile = ({ item }: { item: Language }) => (
    <LanguageTile
      language={item}
      selected={item.code === selectedCode}
      onPress={handleSelect}
    />
  );

  const listHeader = (
    <View style={styles.listHeader}>
      <TextField
        icon={Search}
        value={query}
        onChangeText={setQuery}
        placeholder={t('language.searchPlaceholder')}
        autoCorrect={false}
        returnKeyType="search"
      />
      {visibleSuggested.length > 0 ? (
        <View style={styles.section}>
          <View style={styles.sectionTitle}>
            <MapPin size={14} color={colors.primaryLight} />
            <AppText variant="label" color="textSecondary">
              {t('language.suggested')}
            </AppText>
          </View>
          <View style={styles.row}>
            {visibleSuggested.map(language => (
              <LanguageTile
                key={language.code}
                language={language}
                selected={language.code === selectedCode}
                onPress={handleSelect}
              />
            ))}
            {visibleSuggested.length % 2 === 1 ? <View style={styles.spacer} /> : null}
          </View>
        </View>
      ) : null}
      <View style={styles.sectionTitleRow}>
        <AppText variant="label" color="textSecondary">
          {t('language.allLanguages')}
        </AppText>
        <AppText variant="caption" color="textMuted">
          {t('language.shownCount', { count: visibleOthers.length })}
        </AppText>
      </View>
    </View>
  );

  return (
    <Screen
      edges={['bottom']}
      header={
        <AppHeader
          rounded
          onBack={navigation.canGoBack() ? navigation.goBack : undefined}
          right={<Logo size="sm" framed />}
        >
          <View style={styles.heading}>
            <AppText variant="title" color="textOnPrimary" accessibilityRole="header">
              {t('language.title')}
            </AppText>
            {hindiHint('language.title') ? (
              <AppText variant="bodyStrong" color="textOnPrimary">
                {hindiHint('language.title')}
              </AppText>
            ) : null}
            <AppText variant="caption" color="textOnPrimary" style={styles.subtitle}>
              {t('language.subtitle')}
            </AppText>
          </View>
        </AppHeader>
      }
      footer={
        <>
          <Button
            title={t('language.continueIn', { language: selectedLanguage.nativeName })}
            icon={ChevronRight}
            iconPosition="right"
            onPress={handleContinue}
          />
          <AppText variant="caption" color="textMuted" align="center">
            {t('language.selected', { language: selectedLanguage.englishName })}
          </AppText>
        </>
      }
    >
      <FlatList
        data={visibleOthers}
        keyExtractor={item => item.code}
        renderItem={renderTile}
        numColumns={2}
        columnWrapperStyle={styles.row}
        contentContainerStyle={styles.list}
        ListHeaderComponent={listHeader}
        ListEmptyComponent={
          <AppText color="textSecondary" align="center">
            {t('language.noResults', { query })}
          </AppText>
        }
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  heading: {
    marginTop: spacing.md,
    gap: spacing.xxs,
  },
  subtitle: {
    marginTop: spacing.xs,
    opacity: 0.9,
  },
  list: {
    padding: spacing.lg,
    gap: spacing.md,
  },
  listHeader: {
    gap: spacing.lg,
  },
  section: {
    gap: spacing.sm,
  },
  sectionTitle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  sectionTitleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  row: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  spacer: {
    flex: 1,
  },
});
