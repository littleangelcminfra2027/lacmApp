import { Building2, Search } from 'lucide-react-native';
import { useState } from 'react';
import { FlatList, StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import {
  AnimatedListItem,
  AppHeader,
  AppText,
  EmptyState,
  SkeletonList,
  TextField,
} from '@/components';
import { useDebouncedValue } from '@/hooks/useDebouncedValue';
import type { RootStackScreenProps } from '@/navigation/types';
import { colors, spacing } from '@/theme';

import { ChipRow, type ChipOption } from '../components/ChipRow';
import { CompanyCard } from '../components/CompanyCard';
import { COMPANY_SECTORS, type CompanySector } from '../constants/network';
import { useCompanies } from '../hooks/useNetwork';
import { matchesCompanyQuery } from '../utils/summaries';

type Props = RootStackScreenProps<'Companies'>;

/** Verified companies across India, by sector (design 36). */
export function CompaniesScreen({ navigation, route }: Props) {
  const { t } = useTranslation();
  const [sector, setSector] = useState<CompanySector | null>(
    route.params?.sector ?? null,
  );
  const [query, setQuery] = useState('');
  const debouncedQuery = useDebouncedValue(query);
  const { data, isPending, isError, refetch } = useCompanies({ sector });

  const companies = (data ?? []).filter(company =>
    matchesCompanyQuery(company, debouncedQuery),
  );
  const sectorOptions: ChipOption<CompanySector>[] = [
    { key: null, label: t('network.allSectors') },
    ...COMPANY_SECTORS.map(key => ({ key, label: t(`network.sectors.${key}`) })),
  ];

  return (
    <View style={styles.flex}>
      <AppHeader
        title={t('network.companies.title')}
        subtitle={t('network.companies.subtitle')}
        onBack={navigation.goBack}
      >
        <View style={styles.searchBox}>
          <TextField
            icon={Search}
            value={query}
            onChangeText={setQuery}
            placeholder={t('network.companies.searchPlaceholder')}
            accessibilityLabel={t('network.companies.searchPlaceholder')}
            returnKeyType="search"
            autoCorrect={false}
          />
        </View>
      </AppHeader>
      <View>
        <ChipRow options={sectorOptions} selected={sector} onSelect={setSector} />
      </View>

      {isPending ? (
        <SkeletonList />
      ) : isError ? (
        <EmptyState
          icon={Building2}
          title={t('network.loadFailed')}
          actionLabel={t('common.retry')}
          onAction={() => refetch()}
        />
      ) : (
        <FlatList
          data={companies}
          keyExtractor={company => company.id}
          contentContainerStyle={styles.list}
          keyboardShouldPersistTaps="handled"
          ListHeaderComponent={
            <AppText variant="caption" color="textSecondary">
              {t('network.companyCount', { count: companies.length })}
            </AppText>
          }
          ListEmptyComponent={
            <EmptyState icon={Building2} title={t('network.companies.empty')} />
          }
          renderItem={({ item, index }) => (
            <AnimatedListItem index={index}>
              <CompanyCard
                company={item}
                onPress={() =>
                  navigation.navigate('CompanyProfile', { companyId: item.id })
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
  searchBox: {
    marginTop: spacing.md,
  },
  list: {
    padding: spacing.lg,
    paddingTop: spacing.sm,
    gap: spacing.md,
  },
});
