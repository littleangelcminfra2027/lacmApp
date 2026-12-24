import { Heart } from 'lucide-react-native';
import { useState } from 'react';
import { ScrollView, StyleSheet } from 'react-native';
import { useTranslation } from 'react-i18next';

import {
  AnimatedListItem,
  AppHeader,
  Card,
  EmptyState,
  Screen,
  TopTabs,
  type TopTab,
} from '@/components';
import type { RootStackScreenProps } from '@/navigation/types';
import { colors, spacing } from '@/theme';
import { callPhone } from '@/utils/contact';

import type { SavedKind } from '../api/types';
import {
  SavedMachineRow,
  SavedSupplierRow,
  SavedWorkerRow,
} from '../components/SavedRows';
import { useSavedLists } from '../hooks/useSaved';

type Props = RootStackScreenProps<'Saved'>;

const KINDS: readonly SavedKind[] = ['workers', 'machines', 'suppliers'];

/** "Saved" workers, machines and shops (design screens 84 to 86). */
export function SavedScreen({ navigation, route }: Props) {
  const { t } = useTranslation();
  const lists = useSavedLists();
  const [tab, setTab] = useState<SavedKind>(route.params?.tab ?? 'workers');

  const tabs: TopTab<SavedKind>[] = KINDS.map(kind => ({
    key: kind,
    label: t('saved.tabCount', {
      tab: t(`saved.tabs.${kind}`),
      count: lists[kind].length,
    }),
  }));

  const rows = () => {
    switch (tab) {
      case 'workers':
        return lists.workers.map((worker, index) => (
          <AnimatedListItem
            key={worker.id}
            index={index}
            animateRemoval
            style={index > 0 ? styles.divider : undefined}
          >
            <SavedWorkerRow
              worker={worker}
              onOpen={() => navigation.navigate('WorkerProfile', { workerId: worker.id })}
            />
          </AnimatedListItem>
        ));
      case 'machines':
        return lists.machines.map((machine, index) => (
          <AnimatedListItem
            key={machine.id}
            index={index}
            animateRemoval
            style={index > 0 ? styles.divider : undefined}
          >
            <SavedMachineRow
              machine={machine}
              onOpen={() =>
                navigation.navigate('MachineProfile', { machineId: machine.id })
              }
            />
          </AnimatedListItem>
        ));
      case 'suppliers':
        return lists.suppliers.map((supplier, index) => (
          <AnimatedListItem
            key={supplier.id}
            index={index}
            animateRemoval
            style={index > 0 ? styles.divider : undefined}
          >
            <SavedSupplierRow
              supplier={supplier}
              onCall={() => callPhone(supplier.phone)}
              onRequestQuote={() => navigation.navigate('Materials')}
            />
          </AnimatedListItem>
        ));
    }
  };

  return (
    <Screen
      edges={['bottom']}
      header={<AppHeader title={t('saved.title')} onBack={navigation.goBack} />}
    >
      <TopTabs tabs={tabs} activeKey={tab} onChange={setTab} />
      <ScrollView contentContainerStyle={styles.content}>
        {lists[tab].length === 0 ? (
          <EmptyState
            icon={Heart}
            title={t(`saved.empty.${tab}`)}
            body={t('saved.emptyHint')}
          />
        ) : (
          <Card style={styles.list}>{rows()}</Card>
        )}
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    flexGrow: 1,
    padding: spacing.lg,
    paddingBottom: spacing.xxl,
  },
  list: {
    paddingVertical: spacing.xs,
  },
  divider: {
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
});
