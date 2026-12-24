import {
  ClipboardPen,
  Construction,
  Package,
  ReceiptIndianRupee,
  Truck,
  UserCheck,
  type LucideIcon,
} from 'lucide-react-native';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import {
  AppHeader,
  AppText,
  Button,
  Card,
  EmptyState,
  IconTile,
  LoadingView,
  ProgressBar,
  Screen,
  TopTabs,
  type TopTab,
} from '@/components';
import { SiteLabourTab } from '@/features/labour';
import { SiteMaterialsTab } from '@/features/materials';
import { SiteMachinesTab } from '@/features/rentals';
import type { RootStackScreenProps } from '@/navigation/types';
import { colors, radius, shadows, spacing } from '@/theme';
import { parseIsoDate } from '@/utils/date';
import { formatRupeesCompact } from '@/utils/format';

import type { Site } from '../api/types';
import { StageList } from '../components/StageList';
import { useMySite } from '../hooks/useSites';
import { budgetHealth, floorsLabel } from '../utils/siteUtils';

type Props = RootStackScreenProps<'SiteOverview'>;

const TABS = ['overview', 'labour', 'materials', 'machines'] as const;
type SiteTab = (typeof TABS)[number];

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.fact}>
      <AppText variant="caption" color="textSecondary">
        {label}
      </AppText>
      <AppText variant="bodyStrong">{value}</AppText>
    </View>
  );
}

interface QuickAction {
  key: string;
  icon: LucideIcon;
  label: string;
  onPress: () => void;
}

function QuickActions({ actions }: { actions: readonly QuickAction[] }) {
  return (
    <View style={styles.actions}>
      {actions.map(action => (
        <Pressable
          key={action.key}
          onPress={action.onPress}
          accessibilityRole="button"
          style={({ pressed }) => [styles.action, pressed && styles.pressed]}
        >
          <IconTile icon={action.icon} tone="accent" size={40} />
          <AppText variant="label" style={styles.flex}>
            {action.label}
          </AppText>
        </Pressable>
      ))}
    </View>
  );
}

interface SiteOverviewProps {
  site: Site;
  onOpenExpenses: () => void;
  quickActions: readonly QuickAction[];
}

function SiteOverview({ site, onOpenExpenses, quickActions }: SiteOverviewProps) {
  const { t, i18n } = useTranslation();
  const { health, spentPercent } = budgetHealth(site);
  const formatDate = (isoDate: string | null) =>
    isoDate
      ? parseIsoDate(isoDate).toLocaleDateString(i18n.language, {
          day: 'numeric',
          month: 'short',
          year: 'numeric',
        })
      : t('sites.notSet');

  return (
    <ScrollView contentContainerStyle={styles.content}>
      <Card style={styles.card}>
        <View style={styles.spread}>
          <AppText variant="bodyStrong">{t('sites.workDone')}</AppText>
          <AppText variant="heading" color="primary">
            {t('sites.percent', { value: site.progressPercent })}
          </AppText>
        </View>
        <ProgressBar percent={site.progressPercent} tone="accent" />
        <View style={styles.facts}>
          <Fact label={t('sites.started')} value={formatDate(site.startDate)} />
          <Fact label={t('sites.handoverTarget')} value={formatDate(site.handoverDate)} />
        </View>
        <View style={styles.facts}>
          <Fact label={t('sites.owner')} value={site.ownerName ?? t('sites.notSet')} />
          <Fact
            label={t('sites.engineer')}
            value={site.engineerName ?? t('sites.notSet')}
          />
        </View>
      </Card>

      <AppText variant="subheading" accessibilityRole="header">
        {t('sites.budgetTitle')}
      </AppText>
      <Card style={styles.card}>
        <View style={styles.spread}>
          <AppText variant="caption" color="textSecondary">
            {t('sites.spentSoFar')}
          </AppText>
          <AppText variant="caption" color="textSecondary">
            {t('sites.ofBudget', { amount: formatRupeesCompact(site.budget) })}
          </AppText>
        </View>
        <AppText variant="title">{formatRupeesCompact(site.spent)}</AppText>
        <ProgressBar percent={spentPercent} />
        <AppText variant="label" color={health === 'onBudget' ? 'success' : 'danger'}>
          {t(`sites.${health}`, {
            spent: spentPercent,
            done: site.progressPercent,
          })}
        </AppText>
        <Button
          title={t('sites.seeExpenses')}
          onPress={onOpenExpenses}
          variant="secondary"
          size="md"
          icon={ReceiptIndianRupee}
        />
      </Card>

      <AppText variant="subheading" accessibilityRole="header">
        {t('sites.stagesTitle')}
      </AppText>
      <StageList stages={site.stages} />

      <AppText variant="subheading" accessibilityRole="header">
        {t('sites.quickActions')}
      </AppText>
      <QuickActions actions={quickActions} />
    </ScrollView>
  );
}

/** "Site overview" (design screen 25): progress, budget and stages of one site. */
export function SiteOverviewScreen({ navigation, route }: Props) {
  const { t } = useTranslation();
  const { data: site, isPending } = useMySite(route.params.siteId);
  const [tab, setTab] = useState<SiteTab>('overview');

  const tabs: TopTab<SiteTab>[] = TABS.map(key => ({
    key,
    label: t(`sites.tabs.${key}`),
  }));

  return (
    <Screen
      edges={['bottom']}
      header={
        <>
          <AppHeader
            title={site?.name}
            subtitle={
              site
                ? t('sites.cardSubtitle', {
                    address: site.address,
                    type: t(`sites.workTypes.${site.workType}`),
                    floors: floorsLabel(site.floorsAboveGround),
                  })
                : undefined
            }
            onBack={navigation.goBack}
          />
          <TopTabs tabs={tabs} activeKey={tab} onChange={setTab} />
        </>
      }
    >
      {isPending ? (
        <LoadingView />
      ) : !site ? (
        <EmptyState icon={Construction} title={t('sites.notFound')} />
      ) : tab === 'overview' ? (
        <SiteOverview
          site={site}
          onOpenExpenses={() =>
            navigation.navigate('SiteExpenses', { siteId: site.id, siteName: site.name })
          }
          quickActions={[
            {
              key: 'attendance',
              icon: UserCheck,
              label: t('sites.markAttendance'),
              onPress: () => setTab('labour'),
            },
            {
              key: 'material',
              icon: Package,
              label: t('sites.addMaterial'),
              onPress: () =>
                navigation.navigate('MaterialReceived', {
                  siteId: site.id,
                  siteName: site.name,
                }),
            },
            {
              key: 'machine',
              icon: Truck,
              label: t('sites.bookMachine'),
              onPress: () =>
                navigation.navigate('MachineList', {
                  site: { id: site.id, name: site.name, address: site.address },
                }),
            },
            {
              key: 'report',
              icon: ClipboardPen,
              label: t('sites.dailyReport'),
              onPress: () =>
                navigation.navigate('DailyReport', {
                  siteId: site.id,
                  siteName: site.name,
                }),
            },
          ]}
        />
      ) : tab === 'machines' ? (
        <SiteMachinesTab
          siteId={site.id}
          onBookMachine={() =>
            navigation.navigate('MachineList', {
              site: { id: site.id, name: site.name, address: site.address },
            })
          }
        />
      ) : tab === 'materials' ? (
        <SiteMaterialsTab
          siteId={site.id}
          onAddReceipt={() =>
            navigation.navigate('MaterialReceived', {
              siteId: site.id,
              siteName: site.name,
            })
          }
          onOrder={() =>
            navigation.navigate('Materials', {
              site: { id: site.id, name: site.name, address: site.address },
            })
          }
        />
      ) : tab === 'labour' ? (
        <SiteLabourTab
          siteId={site.id}
          onOpenWageTracker={() =>
            navigation.navigate('WageTracker', { siteId: site.id, siteName: site.name })
          }
          onAddWorker={() =>
            navigation.navigate('AddSiteWorker', { siteId: site.id, siteName: site.name })
          }
        />
      ) : (
        <EmptyState
          icon={Construction}
          title={t('comingSoon.title')}
          body={t('comingSoon.body')}
        />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    padding: spacing.lg,
    gap: spacing.md,
    paddingBottom: spacing.huge,
    backgroundColor: colors.background,
  },
  card: {
    gap: spacing.md,
  },
  spread: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  facts: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  fact: {
    flex: 1,
    gap: spacing.xxs,
  },
  actions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  action: {
    // Two actions a row with one gap between them.
    flexBasis: '47%',
    flexGrow: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    ...shadows.card,
  },
  pressed: {
    opacity: 0.85,
  },
  flex: {
    flex: 1,
  },
});
