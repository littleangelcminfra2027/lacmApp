import { FileText } from 'lucide-react-native';
import { useState } from 'react';
import { FlatList, StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import {
  AnimatedListItem,
  AppHeader,
  AppText,
  Badge,
  Button,
  Card,
  EmptyState,
  SkeletonList,
} from '@/components';
import type { RootStackScreenProps } from '@/navigation/types';
import { colors, spacing } from '@/theme';
import { daysFromToday, formatShortDate } from '@/utils/date';

import type { Tender } from '../api/types';
import { ChipRow, type ChipOption } from '../components/ChipRow';
import { TENDER_TYPES, type TenderType } from '../constants/network';
import { useTenders } from '../hooks/useNetwork';
import { formatCrore } from '../utils/format';

type Props = RootStackScreenProps<'Tenders'>;

/** Bids closing within this many days are shown in red. */
const CLOSING_SOON_DAYS = 7;

/** Open tenders, work orders and subcontracts (design 41). */
export function TendersScreen({ navigation }: Props) {
  const { t, i18n } = useTranslation();
  const [type, setType] = useState<TenderType | null>(null);
  const { data, isPending, isError, refetch } = useTenders(type);

  const typeOptions: ChipOption<TenderType>[] = [
    { key: null, label: t('network.tenders.all') },
    ...TENDER_TYPES.map(key => ({ key, label: t(`network.tenders.typesPlural.${key}`) })),
  ];

  const renderItem = ({ item, index }: { item: Tender; index: number }) => {
    const closingSoon = daysFromToday(item.lastDate) <= CLOSING_SOON_DAYS;
    return (
      <AnimatedListItem index={index}>
        <Card
          style={styles.card}
          onPress={() =>
            navigation.navigate('ProjectDetail', { projectId: item.projectId })
          }
        >
          <View style={styles.titleRow}>
            <AppText variant="bodyStrong" style={styles.flex}>
              {item.title}
            </AppText>
            <Badge label={t(`network.tenders.types.${item.type}`)} tone="success" />
          </View>
          <AppText variant="caption" color="textSecondary">
            {`${item.companyName} · ${item.city}`}
          </AppText>
          <View style={styles.facts}>
            <AppText variant="caption">
              {t('network.tenders.value', { value: formatCrore(item.valueCrore) })}
            </AppText>
            <AppText variant="label" color={closingSoon ? 'danger' : 'textSecondary'}>
              {t('network.tenders.lastDate', {
                date: formatShortDate(item.lastDate, i18n.language),
              })}
            </AppText>
          </View>
          <Button
            title={t('network.tenders.apply')}
            size="md"
            onPress={() =>
              navigation.navigate('ApplyForWork', { projectId: item.projectId })
            }
          />
        </Card>
      </AnimatedListItem>
    );
  };

  return (
    <View style={styles.screen}>
      <AppHeader
        title={t('network.tenders.title')}
        subtitle={t('network.tenders.subtitle')}
        onBack={navigation.goBack}
      />
      <View>
        <ChipRow options={typeOptions} selected={type} onSelect={setType} />
      </View>
      {isPending ? (
        <SkeletonList />
      ) : isError ? (
        <EmptyState
          icon={FileText}
          title={t('network.loadFailed')}
          actionLabel={t('common.retry')}
          onAction={() => refetch()}
        />
      ) : (
        <FlatList
          data={data}
          keyExtractor={item => item.id}
          renderItem={renderItem}
          contentContainerStyle={styles.list}
          ListEmptyComponent={
            <EmptyState icon={FileText} title={t('network.tenders.empty')} />
          }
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
  list: {
    padding: spacing.lg,
    paddingTop: spacing.sm,
    gap: spacing.md,
  },
  card: {
    gap: spacing.sm,
  },
  titleRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    alignItems: 'flex-start',
  },
  facts: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.lg,
  },
});
