import { Building2, Plus } from 'lucide-react-native';
import { FlatList, Pressable, RefreshControl, StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import {
  AnimatedListItem,
  AppHeader,
  AppText,
  EmptyState,
  Screen,
  SkeletonList,
  StatTile,
} from '@/components';
import type { MainTabScreenProps } from '@/navigation/types';
import { colors, spacing } from '@/theme';
import { formatRupeesCompact } from '@/utils/format';

import type { Site } from '../api/types';
import { SiteCard } from '../components/SiteCard';
import { useMySites } from '../hooks/useSites';

type Props = MainTabScreenProps<'Sites'>;

function SitesSummary({ sites }: { sites: readonly Site[] }) {
  const { t, i18n } = useTranslation();
  const workersToday = sites.reduce((sum, site) => sum + site.workersToday, 0);
  const spentThisMonth = sites.reduce((sum, site) => sum + site.spentThisMonth, 0);
  const month = new Date().toLocaleDateString(i18n.language, { month: 'short' });

  return (
    <View style={styles.summary}>
      <StatTile label={t('sites.activeSites')} value={String(sites.length)} />
      <StatTile label={t('sites.workersTodayTitle')} value={String(workersToday)} />
      <StatTile
        label={t('sites.spentIn', { month })}
        value={formatRupeesCompact(spentThisMonth)}
      />
    </View>
  );
}

/** "My sites" (design screen 24): every running site with progress and spend. */
export function MySitesScreen({ navigation }: Props) {
  const { t } = useTranslation();
  const sites = useMySites();
  const addSite = () => navigation.navigate('AddSite');
  const refresh = () => {
    void sites.refetch();
  };

  return (
    <Screen
      edges={[]}
      header={
        <AppHeader
          title={t('sites.title')}
          right={
            <Pressable
              onPress={addSite}
              hitSlop={12}
              accessibilityRole="button"
              accessibilityLabel={t('sites.addTitle')}
            >
              <Plus size={26} color={colors.textOnPrimary} />
            </Pressable>
          }
        />
      }
    >
      {sites.isPending ? (
        <SkeletonList />
      ) : sites.isError ? (
        <EmptyState
          icon={Building2}
          title={t('errors.generic')}
          actionLabel={t('common.retry')}
          onAction={refresh}
        />
      ) : (
        <FlatList
          data={sites.data}
          keyExtractor={site => site.id}
          contentContainerStyle={sites.data.length > 0 ? styles.list : styles.empty}
          refreshControl={
            <RefreshControl
              refreshing={sites.isRefetching}
              onRefresh={refresh}
              tintColor={colors.primary}
            />
          }
          ListHeaderComponent={
            sites.data.length > 0 ? (
              <View style={styles.header}>
                <SitesSummary sites={sites.data} />
                <AppText variant="subheading" accessibilityRole="header">
                  {t('sites.running')}
                </AppText>
              </View>
            ) : undefined
          }
          renderItem={({ item, index }) => (
            <AnimatedListItem index={index}>
              <SiteCard
                site={item}
                onPress={() => navigation.navigate('SiteOverview', { siteId: item.id })}
              />
            </AnimatedListItem>
          )}
          ListEmptyComponent={
            <EmptyState
              icon={Building2}
              title={t('sites.emptyTitle')}
              body={t('sites.emptyBody')}
              actionLabel={t('sites.addTitle')}
              onAction={addSite}
            />
          }
        />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  list: {
    padding: spacing.lg,
    gap: spacing.md,
    paddingBottom: spacing.huge,
  },
  empty: {
    flexGrow: 1,
  },
  header: {
    gap: spacing.lg,
  },
  summary: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
});
