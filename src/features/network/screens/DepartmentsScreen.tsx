import { StyleSheet } from 'react-native';
import { useTranslation } from 'react-i18next';

import { AnimatedListItem, AppHeader, AppText, Screen } from '@/components';
import type { RootStackScreenProps } from '@/navigation/types';
import { spacing } from '@/theme';

import { DepartmentRow } from '../components/DepartmentRow';
import {
  COMPANY_SECTORS,
  DEPARTMENT_ICONS,
  OTHER_DEPARTMENTS,
  SECTOR_ICONS,
  type OtherDepartment,
} from '../constants/network';
import { useCompanies } from '../hooks/useNetwork';

type Props = RootStackScreenProps<'Departments'>;

/** "All departments": every sector, then the other parts of the app (design 35). */
export function DepartmentsScreen({ navigation }: Props) {
  const { t } = useTranslation();
  const { data: companies } = useCompanies({ sector: null });

  const openOther: Record<OtherDepartment, (() => void) | undefined> = {
    machinery: () => navigation.navigate('MachineList'),
    labour: () => navigation.navigate('Main', { screen: 'Search' }),
    materials: () => navigation.navigate('Materials'),
    tenders: () => navigation.navigate('Projects'),
    officers: () => navigation.navigate('Companies'),
    // Billing and GST invoices (design 49) are not built yet.
    finance: undefined,
  };

  const total = COMPANY_SECTORS.length + OTHER_DEPARTMENTS.length;

  return (
    <Screen
      scroll
      edges={['bottom']}
      header={
        <AppHeader
          title={t('network.departments.title')}
          subtitle={t('network.departments.subtitle', { count: total })}
          onBack={navigation.goBack}
        />
      }
      contentStyle={styles.content}
    >
      <AppText variant="caption" color="textSecondary">
        {t('network.departments.intro')}
      </AppText>
      {COMPANY_SECTORS.map((sector, index) => {
        const count = companies?.filter(company => company.sector === sector).length;
        return (
          <AnimatedListItem key={sector} index={index}>
            <DepartmentRow
              icon={SECTOR_ICONS[sector]}
              title={t(`network.departments.sectors.${sector}.title`)}
              description={t(`network.departments.sectors.${sector}.description`)}
              badge={
                count === undefined ? undefined : t('network.companyCount', { count })
              }
              onPress={() => navigation.navigate('Companies', { sector })}
            />
          </AnimatedListItem>
        );
      })}
      {OTHER_DEPARTMENTS.map(department => {
        const onPress = openOther[department];
        return (
          <DepartmentRow
            key={department}
            icon={DEPARTMENT_ICONS[department]}
            title={t(`network.departments.other.${department}.title`)}
            description={t(`network.departments.other.${department}.description`)}
            badge={onPress ? undefined : t('network.departments.comingSoon')}
            onPress={onPress}
          />
        );
      })}
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: spacing.md,
  },
});
