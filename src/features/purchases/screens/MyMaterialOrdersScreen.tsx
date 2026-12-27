import { Box } from 'lucide-react-native';
import { FlatList, StyleSheet } from 'react-native';
import { useTranslation } from 'react-i18next';

import { AppHeader, EmptyState, Screen, SkeletonList } from '@/components';
import type { RootStackScreenProps } from '@/navigation/types';
import { spacing } from '@/theme';

import { MaterialOrderCard } from '../components/MaterialOrderCard';
import { useMyRequests } from '../hooks/usePurchases';

type Props = RootStackScreenProps<'MyMaterialOrders'>;

/** Every quote request and material order, newest first. Opens the quotes for one. */
export function MyMaterialOrdersScreen({ navigation }: Props) {
  const { t } = useTranslation();
  const requests = useMyRequests();

  return (
    <Screen
      edges={['bottom']}
      header={<AppHeader title={t('purchases.myTitle')} onBack={navigation.goBack} />}
    >
      {requests.isPending ? (
        <SkeletonList />
      ) : requests.isError ? (
        <EmptyState
          icon={Box}
          title={t('errors.generic')}
          actionLabel={t('common.retry')}
          onAction={() => {
            void requests.refetch();
          }}
        />
      ) : (
        <FlatList
          data={requests.data}
          keyExtractor={item => item.request.id}
          contentContainerStyle={requests.data.length > 0 ? styles.list : styles.empty}
          renderItem={({ item }) => (
            <MaterialOrderCard
              item={item}
              onPress={() =>
                navigation.navigate('CompareQuotes', { requestId: item.request.id })
              }
            />
          )}
          ListEmptyComponent={
            <EmptyState
              icon={Box}
              title={t('purchases.myEmpty')}
              body={t('purchases.myEmptyBody')}
              actionLabel={t('purchases.requestTitle')}
              onAction={() => navigation.navigate('Materials')}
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
  },
  empty: {
    flexGrow: 1,
  },
});
