import { Bell, Map as MapIcon, ShieldCheck } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { AppText, Avatar, Badge, Card } from '@/components';
import { spacing } from '@/theme';

import type { CompanySummary } from '../api/types';

export interface CompanyCardProps {
  company: CompanySummary;
  onPress: () => void;
}

/** A company in the Companies list (design 36). */
export function CompanyCard({ company, onPress }: CompanyCardProps) {
  const { t } = useTranslation();
  return (
    <Card onPress={onPress} style={styles.card}>
      <View style={styles.top}>
        <Avatar name={company.name} tone={company.verified ? 'accent' : 'primary'} />
        <View style={styles.text}>
          <AppText variant="bodyStrong">{company.name}</AppText>
          <AppText variant="caption" color="textSecondary">
            {t('network.companyMeta', {
              sector: t(`network.sectors.${company.sector}`),
              city: company.headOffice,
              count: company.statesCount,
            })}
          </AppText>
          {company.verified ? (
            <View style={styles.badges}>
              <Badge
                label={t('network.verifiedCompany')}
                tone="success"
                icon={ShieldCheck}
              />
            </View>
          ) : null}
        </View>
      </View>
      <View style={styles.badges}>
        <Badge
          label={t('network.projectCount', { count: company.projectCount })}
          icon={MapIcon}
        />
        <Badge
          label={t('network.openNeedCount', { count: company.openNeedCount })}
          tone="accent"
          icon={Bell}
        />
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: spacing.md,
  },
  top: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  text: {
    flex: 1,
    gap: spacing.xxs,
  },
  badges: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginTop: spacing.xxs,
  },
});
