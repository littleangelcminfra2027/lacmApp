import {
  Briefcase,
  Building2,
  CalendarDays,
  Lock,
  ShieldCheck,
} from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import {
  AppHeader,
  AppText,
  Badge,
  Button,
  Card,
  EmptyState,
  LoadingView,
  Screen,
  SectionHeader,
  StatTile,
} from '@/components';
import type { RootStackScreenProps } from '@/navigation/types';
import { colors, spacing } from '@/theme';

import { ContactRow } from '../components/ContactRow';
import { NeedRow } from '../components/NeedRow';
import { ProjectCard } from '../components/ProjectCard';
import { useCompany } from '../hooks/useNetwork';

type Props = RootStackScreenProps<'CompanyProfile'>;

/** How many open requirements to list before "See all". */
const NEEDS_SHOWN = 4;

/** A company's profile: numbers, open requirements, projects, contacts (design 37). */
export function CompanyProfileScreen({ navigation, route }: Props) {
  const { t } = useTranslation();
  const { data, isPending } = useCompany(route.params.companyId);

  if (isPending) {
    return <LoadingView />;
  }
  if (!data) {
    return (
      <Screen edges={['bottom']} header={<AppHeader onBack={navigation.goBack} />}>
        <EmptyState icon={Building2} title={t('network.companyNotFound')} />
      </Screen>
    );
  }

  const { company, projects } = data;
  const openNeeds = projects.flatMap(project =>
    project.needs.map(need => ({ need, project })),
  );
  const openProjects = () => navigation.navigate('Projects', { sector: company.sector });
  const [firstContact] = company.contacts;

  return (
    <Screen
      scroll
      edges={['bottom']}
      header={
        <AppHeader onBack={navigation.goBack}>
          <View style={styles.hero}>
            <AppText variant="title" color="textOnPrimary" accessibilityRole="header">
              {company.name}
            </AppText>
            <AppText variant="caption" color="textOnPrimary" style={styles.soft}>
              {t('network.companyHeadline', {
                sector: t(`network.sectors.${company.sector}`),
                city: company.headOffice,
              })}
            </AppText>
            <View style={styles.badges}>
              {company.verified ? (
                <Badge
                  label={t('network.verifiedCompany')}
                  tone="success"
                  icon={ShieldCheck}
                />
              ) : null}
              <Badge
                label={t('network.worksInStates', { count: company.statesCount })}
                tone="accent"
              />
            </View>
          </View>
        </AppHeader>
      }
      contentStyle={styles.content}
    >
      <View style={styles.stats}>
        <StatTile
          label={t('network.stats.projects')}
          value={String(company.projectCount)}
        />
        <StatTile
          label={t('network.stats.openNeeds')}
          value={String(company.openNeedCount)}
        />
        <StatTile
          label={t('network.stats.vendors')}
          value={String(company.vendorCount)}
        />
      </View>

      <View style={styles.actions}>
        <Button
          title={t('network.registerAsVendor')}
          icon={Briefcase}
          onPress={() =>
            navigation.navigate('VendorRegistration', { companyId: company.id })
          }
          style={styles.flex}
        />
        {firstContact ? (
          <Button
            title={t('network.requestMeeting')}
            icon={CalendarDays}
            variant="secondary"
            onPress={() =>
              navigation.navigate('RequestMeeting', {
                companyId: company.id,
                contactId: firstContact.id,
              })
            }
            style={styles.flex}
          />
        ) : null}
      </View>

      {openNeeds.length > 0 ? (
        <View style={styles.section}>
          <SectionHeader
            title={t('network.openRequirements')}
            hint={t('common.live')}
            onSeeAll={openNeeds.length > NEEDS_SHOWN ? openProjects : undefined}
          />
          <Card>
            {openNeeds.slice(0, NEEDS_SHOWN).map(({ need, project }) => (
              <NeedRow key={need.id} need={need} context={project.name} />
            ))}
          </Card>
        </View>
      ) : null}

      <View style={styles.section}>
        <SectionHeader
          title={t('network.projectsTitle')}
          hint={t('network.activeCount', { count: projects.length })}
          onSeeAll={openProjects}
        />
        {projects.map(project => (
          <ProjectCard
            key={project.id}
            project={project}
            hideCompany
            onPress={() =>
              navigation.navigate('ProjectDetail', { projectId: project.id })
            }
          />
        ))}
      </View>

      {company.contacts.length > 0 ? (
        <View style={styles.section}>
          <SectionHeader
            title={t('network.authorisedContacts')}
            hint={t('network.sharedByCompany')}
          />
          <Card>
            {company.contacts.map(contact => (
              <ContactRow key={contact.id} contact={contact} />
            ))}
            <View style={styles.note}>
              <Lock size={14} color={colors.textMuted} />
              <AppText variant="caption" color="textMuted" style={styles.noteText}>
                {t('network.contactsNote')}
              </AppText>
            </View>
          </Card>
        </View>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: {
    gap: spacing.xs,
    paddingTop: spacing.sm,
  },
  soft: {
    opacity: 0.85,
  },
  badges: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginTop: spacing.xs,
  },
  content: {
    gap: spacing.xl,
  },
  stats: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  actions: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  flex: {
    flex: 1,
  },
  section: {
    gap: spacing.sm,
  },
  note: {
    flexDirection: 'row',
    gap: spacing.sm,
    paddingTop: spacing.sm,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
  },
  noteText: {
    flex: 1,
  },
});
