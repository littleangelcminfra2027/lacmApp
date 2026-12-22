import { Map as MapIcon } from 'lucide-react-native';
import { useState } from 'react';
import { FlatList, StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { AnimatedListItem, AppHeader, EmptyState, SkeletonList } from '@/components';
import type { RootStackScreenProps } from '@/navigation/types';
import { colors, spacing } from '@/theme';

import { ChipRow, type ChipOption } from '../components/ChipRow';
import { ProjectCard } from '../components/ProjectCard';
import {
  COMPANY_SECTORS,
  INDIAN_STATES,
  type CompanySector,
  type IndianState,
} from '../constants/network';
import { useProjects } from '../hooks/useNetwork';

type Props = RootStackScreenProps<'Projects'>;

/** Government and private projects across India, by state and type (design 38). */
export function ProjectsScreen({ navigation, route }: Props) {
  const { t } = useTranslation();
  const [state, setState] = useState<IndianState | null>(null);
  const [sector, setSector] = useState<CompanySector | null>(
    route.params?.sector ?? null,
  );
  const { data: projects, isPending, isError, refetch } = useProjects({ state, sector });

  const stateOptions: ChipOption<IndianState>[] = [
    { key: null, label: t('network.allStates') },
    ...INDIAN_STATES.map(key => ({ key, label: t(`network.states.${key}`) })),
  ];
  const sectorOptions: ChipOption<CompanySector>[] = [
    { key: null, label: t('network.allTypes') },
    ...COMPANY_SECTORS.map(key => ({ key, label: t(`network.sectors.${key}`) })),
  ];

  return (
    <View style={styles.flex}>
      <AppHeader
        title={t('network.projects.title')}
        subtitle={t('network.projects.subtitle')}
        onBack={navigation.goBack}
      />
      <View style={styles.filters}>
        <ChipRow options={stateOptions} selected={state} onSelect={setState} />
        <ChipRow options={sectorOptions} selected={sector} onSelect={setSector} />
      </View>

      {isPending ? (
        <SkeletonList />
      ) : isError ? (
        <EmptyState
          icon={MapIcon}
          title={t('network.loadFailed')}
          actionLabel={t('common.retry')}
          onAction={() => refetch()}
        />
      ) : (
        <FlatList
          data={projects}
          keyExtractor={project => project.id}
          contentContainerStyle={styles.list}
          ListEmptyComponent={
            <EmptyState icon={MapIcon} title={t('network.projects.empty')} />
          }
          renderItem={({ item, index }) => (
            <AnimatedListItem index={index}>
              <ProjectCard
                project={item}
                onPress={() =>
                  navigation.navigate('ProjectDetail', { projectId: item.id })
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
  flex: {
    flex: 1,
    backgroundColor: colors.background,
  },
  filters: {
    paddingTop: spacing.xs,
  },
  list: {
    padding: spacing.lg,
    paddingTop: spacing.sm,
    gap: spacing.md,
  },
});
