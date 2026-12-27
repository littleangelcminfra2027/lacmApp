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
import { MaterialResultCard, useMaterialSearch } from '@/features/purchases';
import { MachineListCard, useMachineSearch } from '@/features/rentals';
import { useWorkerSearch, WorkerResultCard, type Worker } from '@/features/workers';
import { useDebouncedValue } from '@/hooks/useDebouncedValue';
import type { MainTabScreenProps } from '@/navigation/types';
import { colors, spacing } from '@/theme';

import { SearchFilterChips } from '../components/SearchFilterChips';
import { useSearchFiltersStore } from '../store/searchFiltersStore';

type Props = MainTabScreenProps<'Search'>;

/**
 * Search with quick filters (design 15) and all filters (54). The filters are
 * for workers; machines and materials show up when the typed words match them.
 */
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
  const { data: workers = [], isPending: workersPending } =
    useWorkerSearch(searchFilters);
  const { data: machines = [], isPending: machinesPending } =
    useMachineSearch(debouncedQuery);
  const materials = useMaterialSearch(debouncedQuery);
  const isPending = workersPending || (debouncedQuery.trim() !== '' && machinesPending);
  const hasOtherResults = machines.length > 0 || materials.length > 0;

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
            <View style={styles.sections}>
              {machines.length > 0 ? (
                <View style={styles.section}>
                  <AppText variant="subheading" accessibilityRole="header">
                    {t('home.machinesNearYou')}
                  </AppText>
                  {machines.map(machine => (
                    <MachineListCard
                      key={machine.id}
                      machine={machine}
                      onPress={() =>
                        navigation.navigate('MachineProfile', { machineId: machine.id })
                      }
                    />
                  ))}
                </View>
              ) : null}
              {materials.length > 0 ? (
                <View style={styles.section}>
                  <AppText variant="subheading" accessibilityRole="header">
                    {t('purchases.title')}
                  </AppText>
                  {materials.map(category => (
                    <MaterialResultCard
                      key={category}
                      category={category}
                      onPress={() => navigation.navigate('Materials', { category })}
                    />
                  ))}
                </View>
              ) : null}
              {workers.length > 0 ? (
                <View>
                  <AppText variant="subheading">
                    {t('search.resultCount', { count: workers.length })}
                  </AppText>
                  <AppText variant="caption" color="textSecondary">
                    {t('search.sortedByDistance')}
                  </AppText>
                </View>
              ) : null}
            </View>
          }
          ListEmptyComponent={
            hasOtherResults ? undefined : (
              <EmptyState
                icon={SearchX}
                title={t('search.noResults')}
                body={t('search.noResultsHint')}
                actionLabel={t('search.clearFilters')}
                onAction={clearAll}
              />
            )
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
  sections: {
    gap: spacing.xl,
  },
  section: {
    gap: spacing.md,
  },
  list: {
    flexGrow: 1,
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.huge,
    gap: spacing.md,
  },
});
