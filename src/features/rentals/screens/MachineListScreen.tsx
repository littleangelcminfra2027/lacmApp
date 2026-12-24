import { Truck } from 'lucide-react-native';
import { FlatList, StyleSheet } from 'react-native';
import { useTranslation } from 'react-i18next';

import {
  AnimatedListItem,
  AppHeader,
  EmptyState,
  Screen,
  SkeletonList,
} from '@/components';
import type { RootStackScreenProps } from '@/navigation/types';
import { spacing } from '@/theme';

import { MachineListCard } from '../components/MachineListCard';
import { useMachines } from '../hooks/useRentals';

type Props = RootStackScreenProps<'MachineList'>;

/** Machines for hire near the user, nearest first. */
export function MachineListScreen({ navigation, route }: Props) {
  const { t } = useTranslation();
  const { site } = route.params ?? {};
  const machines = useMachines();

  return (
    <Screen
      edges={['bottom']}
      header={
        <AppHeader
          title={t('rentals.listTitle')}
          subtitle={site?.name}
          onBack={navigation.goBack}
        />
      }
    >
      {machines.isPending ? (
        <SkeletonList />
      ) : (
        <FlatList
          data={machines.data ?? []}
          keyExtractor={machine => machine.id}
          contentContainerStyle={styles.list}
          renderItem={({ item, index }) => (
            <AnimatedListItem index={index}>
              <MachineListCard
                machine={item}
                onPress={() =>
                  navigation.navigate('MachineProfile', { machineId: item.id, site })
                }
              />
            </AnimatedListItem>
          )}
          ListEmptyComponent={<EmptyState icon={Truck} title={t('rentals.noMachines')} />}
        />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  list: {
    padding: spacing.lg,
    gap: spacing.md,
  },
});
