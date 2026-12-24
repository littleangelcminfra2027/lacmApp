import { IdCard, Lock, Search } from 'lucide-react-native';
import { useState } from 'react';
import { FlatList, StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import {
  AnimatedListItem,
  AppHeader,
  AppText,
  Card,
  EmptyState,
  SkeletonList,
  TextField,
} from '@/components';
import { useDebouncedValue } from '@/hooks/useDebouncedValue';
import type { RootStackScreenProps } from '@/navigation/types';
import { colors, radius, spacing } from '@/theme';

import type { DirectoryEntry } from '../api/networkApi';
import { OfficerCard } from '../components/OfficerCard';
import { OFFICER_LEVELS, type OfficerLevel } from '../constants/network';
import { useDirectory } from '../hooks/useNetwork';

type Props = RootStackScreenProps<'Directory'>;

/** Company officers across India who chose to be listed, by role (design 42). */
export function DirectoryScreen({ navigation }: Props) {
  const { t } = useTranslation();
  const [level, setLevel] = useState<OfficerLevel | null>(null);
  const [query, setQuery] = useState('');
  const debouncedQuery = useDebouncedValue(query);
  const { data, isPending, isError, refetch } = useDirectory();

  const needle = debouncedQuery.trim().toLowerCase();
  const matches = (entry: DirectoryEntry) =>
    needle === '' ||
    [
      entry.officer.name,
      entry.companyName,
      entry.officer.projectName ?? '',
      t(`network.directory.levels.${entry.officer.level}.title`),
      t(`network.states.${entry.officer.state}`),
    ].some(text => text.toLowerCase().includes(needle));
  const entries = (data ?? []).filter(
    entry => (!level || entry.officer.level === level) && matches(entry),
  );

  const header = (
    <View style={styles.header}>
      <View style={styles.privacy}>
        <Lock size={14} color={colors.success} />
        <AppText variant="caption" color="success" style={styles.flex}>
          {t('network.directory.privacy')}
        </AppText>
      </View>
      <AppText variant="subheading" accessibilityRole="header">
        {t('network.directory.browseByRole')}
      </AppText>
      <View style={styles.grid}>
        {OFFICER_LEVELS.map(option => (
          <Card
            key={option}
            selected={level === option}
            onPress={() => setLevel(level === option ? null : option)}
            style={styles.tile}
            accessibilityLabel={t(`network.directory.levels.${option}.title`)}
          >
            <AppText variant="label">
              {t(`network.directory.levels.${option}.title`)}
            </AppText>
            <AppText variant="caption" color="textSecondary">
              {t(`network.directory.levels.${option}.hint`)}
            </AppText>
          </Card>
        ))}
      </View>
      <AppText variant="subheading" accessibilityRole="header">
        {level
          ? t('network.directory.levelCount', {
              level: t(`network.directory.levels.${level}.title`),
              count: entries.length,
            })
          : t('network.directory.allCount', { count: entries.length })}
      </AppText>
    </View>
  );

  return (
    <View style={styles.screen}>
      <AppHeader
        title={t('network.directory.title')}
        subtitle={t('network.directory.subtitle')}
        onBack={navigation.goBack}
      >
        <View style={styles.searchBox}>
          <TextField
            icon={Search}
            value={query}
            onChangeText={setQuery}
            placeholder={t('network.directory.searchPlaceholder')}
            accessibilityLabel={t('network.directory.searchPlaceholder')}
            returnKeyType="search"
            autoCorrect={false}
          />
        </View>
      </AppHeader>
      {isPending ? (
        <SkeletonList />
      ) : isError ? (
        <EmptyState
          icon={IdCard}
          title={t('network.loadFailed')}
          actionLabel={t('common.retry')}
          onAction={() => refetch()}
        />
      ) : (
        <FlatList
          data={entries}
          keyExtractor={entry => entry.officer.id}
          contentContainerStyle={styles.list}
          keyboardShouldPersistTaps="handled"
          ListHeaderComponent={header}
          ListEmptyComponent={
            <EmptyState icon={IdCard} title={t('network.directory.empty')} />
          }
          renderItem={({ item, index }) => (
            <AnimatedListItem index={index}>
              <OfficerCard
                entry={item}
                onRequestMeeting={() =>
                  navigation.navigate('RequestMeeting', {
                    companyId: item.companyId,
                    contactId: item.officer.id,
                  })
                }
              />
            </AnimatedListItem>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  flex: {
    flex: 1,
  },
  searchBox: {
    marginTop: spacing.md,
  },
  list: {
    padding: spacing.lg,
    gap: spacing.md,
  },
  header: {
    gap: spacing.md,
  },
  privacy: {
    flexDirection: 'row',
    gap: spacing.sm,
    backgroundColor: colors.successSoft,
    borderRadius: radius.md,
    padding: spacing.md,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  tile: {
    flexBasis: '47%',
    flexGrow: 1,
    gap: spacing.xxs,
  },
});
