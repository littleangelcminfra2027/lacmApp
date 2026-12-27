import type { ReactNode } from 'react';
import {
  ActivityIndicator,
  RefreshControl,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import Animated from 'react-native-reanimated';
import { useTranslation } from 'react-i18next';

import { AppText, Button, SectionHeader } from '@/components';
import { colors, motion, radius, spacing } from '@/theme';

import { HOME_CATEGORIES, type HomeCategoryKey } from '../constants/categories';
import { useHomeFeed } from '../hooks/useHomeFeed';
import { CategoryGrid } from './CategoryGrid';
import { HomeHeader } from './HomeHeader';
import { LiveRequirementCard } from './LiveRequirementCard';
import { MachineCard } from './MachineCard';
import { SupplierRow } from './SupplierRow';
import { UrgentHireBanner } from './UrgentHireBanner';
import { WorkerCard } from './WorkerCard';

export interface FullHomeViewProps {
  onSearch: () => void;
  onPostJob: () => void;
  onSwitchToSimple: () => void;
  onOpenWorker: (workerId: string) => void;
  onOpenMachine: (machineId: string) => void;
  /** "See all" next to machines. */
  onSeeAllMachines: () => void;
  /** "See all" next to suppliers: ask them for quotes. */
  onOpenMaterials: () => void;
  /** A department tile was tapped. */
  onSelectCategory: (key: HomeCategoryKey) => void;
  /** "See all" next to the departments. */
  onSeeAllCategories: () => void;
  /** "See all" next to live requirements. */
  onSeeAllRequirements: () => void;
  onOpenNotifications: () => void;
  /** Shown above the departments, e.g. a provider's requests card. */
  banner?: ReactNode;
}

/** Customer home with every department and nearby listings (design screen 12). */
export function FullHomeView({
  onSearch,
  onPostJob,
  onSwitchToSimple,
  onOpenWorker,
  onOpenMachine,
  onSeeAllMachines,
  onOpenMaterials,
  onSelectCategory,
  onSeeAllCategories,
  onSeeAllRequirements,
  onOpenNotifications,
  banner,
}: FullHomeViewProps) {
  const { t } = useTranslation();
  const { data, isPending, isError, isRefetching, refetch } = useHomeFeed();

  const renderListings = () => {
    if (isPending) {
      return <ActivityIndicator color={colors.primary} style={styles.loader} />;
    }
    if (isError || !data) {
      return (
        <View style={styles.error}>
          <AppText color="textSecondary" align="center">
            {t('home.loadFailed')}
          </AppText>
          <Button
            title={t('common.retry')}
            variant="secondary"
            size="md"
            onPress={() => refetch()}
          />
        </View>
      );
    }
    return (
      <Animated.View entering={motion.fadeIn} style={styles.listings}>
        <View style={styles.section}>
          <SectionHeader
            title={t('home.liveRequirements')}
            onSeeAll={onSeeAllRequirements}
          />
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.carousel}
          >
            {data.liveRequirements.map(requirement => (
              <LiveRequirementCard key={requirement.id} requirement={requirement} />
            ))}
          </ScrollView>
        </View>

        <UrgentHireBanner onPress={onPostJob} />

        <View style={styles.section}>
          <SectionHeader title={t('home.workersNearYou')} onSeeAll={onSearch} />
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.carousel}
          >
            {data.workers.map(worker => (
              <WorkerCard
                key={worker.id}
                worker={worker}
                onPress={item => onOpenWorker(item.id)}
              />
            ))}
          </ScrollView>
        </View>

        <View style={styles.section}>
          <SectionHeader title={t('home.machinesNearYou')} onSeeAll={onSeeAllMachines} />
          <View style={styles.stack}>
            {data.machines.map(machine => (
              <MachineCard
                key={machine.id}
                machine={machine}
                onPress={item => onOpenMachine(item.id)}
              />
            ))}
          </View>
        </View>

        <View style={styles.section}>
          <SectionHeader title={t('home.suppliersNearYou')} onSeeAll={onOpenMaterials} />
          <View style={styles.suppliers}>
            {data.suppliers.map((supplier, index) => (
              <View key={supplier.id} style={index > 0 ? styles.divider : null}>
                <SupplierRow supplier={supplier} />
              </View>
            ))}
          </View>
        </View>
      </Animated.View>
    );
  };

  return (
    <View style={styles.flex}>
      <HomeHeader
        onSearchPress={onSearch}
        onSimpleViewPress={onSwitchToSimple}
        onNotificationsPress={onOpenNotifications}
      />
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isRefetching}
            onRefresh={() => {
              void refetch();
            }}
            tintColor={colors.primary}
          />
        }
      >
        {banner}
        <View style={styles.section}>
          <SectionHeader
            title={t('home.allSolutions')}
            hint={String(HOME_CATEGORIES.length)}
            onSeeAll={onSeeAllCategories}
          />
          <CategoryGrid
            categories={HOME_CATEGORIES}
            onSelect={category => onSelectCategory(category.key)}
          />
        </View>
        {renderListings()}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    padding: spacing.lg,
    gap: spacing.xxl,
    paddingBottom: spacing.huge,
  },
  listings: {
    gap: spacing.xxl,
  },
  section: {
    gap: spacing.xxs,
  },
  carousel: {
    gap: spacing.md,
    paddingRight: spacing.lg,
  },
  stack: {
    gap: spacing.md,
  },
  suppliers: {
    paddingHorizontal: spacing.lg,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  divider: {
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  loader: {
    marginTop: spacing.xxl,
  },
  error: {
    gap: spacing.md,
    alignItems: 'center',
  },
});
