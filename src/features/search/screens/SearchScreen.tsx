import { Search, SearchX } from 'lucide-react-native';
import { useMemo, useState } from 'react';
import { ActivityIndicator, FlatList, StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import {
  AnimatedListItem,
  AppHeader,
  AppText,
  EmptyState,
  TextField,
} from '@/components';
import { useWorkerSearch, WorkerResultCard, type Worker } from '@/features/workers';
import { useDebouncedValue } from '@/hooks/useDebouncedValue';
import type { MainTabScreenProps } from '@/navigation/types';
import { colors, spacing } from '@/theme';

import { SearchFilterChips } from '../components/SearchFilterChips';
import { useSearchFiltersStore } from '../store/searchFiltersStore';

type Props = MainTabScreenProps<'Search'>;

/** Worker search with quick filters (design 15) and all filters (54). */
export function SearchScreen({ navigation }: Props) {
  const { t } = useTranslation();
  const [query, setQuery] = useState('');
  const filters = useSearchFiltersStore(state => state.filters);
  const setFilters = useSearchFiltersStore(state => state.setFilters);
  const clearFilters = useSearchFiltersStore(state => state.clearFilters);
  const debouncedQuery = useDebouncedValue(query);

  const searchFilters = useMemo(
    () => ({ ...filters, query: debouncedQuery }),
    [debouncedQuery, filters],
  );
  const { data: workers = [], isPending } = useWorkerSearch(searchFilters);

  const openWorker = (worker: Worker) =>
    navigation.navigate('WorkerProfile', { workerId: worker.id });

  const clearAll = () => {
    setQuery('');
    clearFilters();
  };

  return (
    <View style={styles.flex}>
      <AppHeader title={t('tabs.search')}>
        <View style={styles.searchBox}>
          <TextField
            icon={Search}
            value={query}
            onChangeText={setQuery}
            placeholder={t('search.placeholder')}
            returnKeyType="search"
            autoCorrect={false}
          />
        </View>
      </AppHeader>

      <View>
        <SearchFilterChips
          filters={filters}
          onChange={setFilters}
          onOpenFilters={() =>
            navigation.navigate('SearchFilters', { query: debouncedQuery })
          }
        />
      </View>

      {isPending ? (
        <ActivityIndicator color={colors.primary} style={styles.loader} />
      ) : (
        <FlatList
          data={workers}
          keyExtractor={worker => worker.id}
          renderItem={({ item, index }) => (
            <AnimatedListItem index={index}>
              <WorkerResultCard worker={item} onPress={openWorker} />
            </AnimatedListItem>
          )}
          contentContainerStyle={styles.list}
          keyboardShouldPersistTaps="handled"
          ListHeaderComponent={
            workers.length > 0 ? (
              <View>
                <AppText variant="subheading">
                  {t('search.resultCount', { count: workers.length })}
                </AppText>
                <AppText variant="caption" color="textSecondary">
                  {t('search.sortedByDistance')}
                </AppText>
              </View>
            ) : undefined
          }
          ListEmptyComponent={
            <EmptyState
              icon={SearchX}
              title={t('search.noResults')}
              body={t('search.noResultsHint')}
              actionLabel={t('search.clearFilters')}
              onAction={clearAll}
            />
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
    backgroundColor: colors.background,
  },
  searchBox: {
    marginTop: spacing.md,
  },
  loader: {
    marginTop: spacing.xxl,
  },
  list: {
    flexGrow: 1,
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.huge,
    gap: spacing.md,
  },
});
