import {
  ChevronRight,
  FileText,
  Map as MapIcon,
  Send,
  Share2,
} from 'lucide-react-native';
import { Pressable, Share, StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import {
  AppHeader,
  AppText,
  Avatar,
  Button,
  Card,
  EmptyState,
  IconTile,
  LoadingView,
  ProgressBar,
  Screen,
  SectionHeader,
} from '@/components';
import type { RootStackScreenProps } from '@/navigation/types';
import { colors, radius, spacing } from '@/theme';
import { parseIsoDate } from '@/utils/date';

import type { Project } from '../api/types';
import { ContactRow } from '../components/ContactRow';
import { NeedRow } from '../components/NeedRow';
import { SECTOR_ICONS } from '../constants/network';
import { useProject } from '../hooks/useNetwork';
import { formatCrore } from '../utils/format';

type Props = RootStackScreenProps<'ProjectDetail'>;

/** One project: key facts, what it needs, documents and contacts (design 39). */
export function ProjectDetailScreen({ navigation, route }: Props) {
  const { t } = useTranslation();
  const { data: project, isPending } = useProject(route.params.projectId);

  const share = (item: Project) => {
    Share.share({
      message: t('network.project.shareMessage', {
        name: item.name,
        company: item.companyName,
        place: item.city,
      }),
    }).catch(() => {
      // Closing the share sheet without sharing is not an error worth showing.
    });
  };

  return (
    <Screen
      scroll
      edges={['bottom']}
      header={
        <AppHeader
          title={t('network.project.title')}
          onBack={navigation.goBack}
          right={
            project ? (
              <Pressable
                onPress={() => share(project)}
                hitSlop={12}
                accessibilityRole="button"
                accessibilityLabel={t('network.project.share')}
              >
                <Share2 size={22} color={colors.textOnPrimary} />
              </Pressable>
            ) : undefined
          }
        />
      }
      contentStyle={styles.content}
    >
      {isPending ? (
        <LoadingView />
      ) : !project ? (
        <EmptyState icon={MapIcon} title={t('network.projectNotFound')} />
      ) : (
        <ProjectBody
          project={project}
          onOpenCompany={() =>
            navigation.navigate('CompanyProfile', { companyId: project.companyId })
          }
          onApply={() => navigation.navigate('ApplyForWork', { projectId: project.id })}
          onMeet={contactId =>
            navigation.navigate('RequestMeeting', {
              companyId: project.companyId,
              contactId,
              projectId: project.id,
            })
          }
        />
      )}
    </Screen>
  );
}

interface ProjectBodyProps {
  project: Project;
  onOpenCompany: () => void;
  onApply: () => void;
  onMeet: (contactId: string) => void;
}

function ProjectBody({ project, onOpenCompany, onApply, onMeet }: ProjectBodyProps) {
  const { t, i18n } = useTranslation();
  const SectorIcon = SECTOR_ICONS[project.sector];
  const timeline = t('network.project.timelineValue', {
    from: formatMonth(project.startsOn, i18n.language),
    to: formatMonth(project.endsOn, i18n.language),
  });

  return (
    <>
      <Card style={styles.summary}>
        <View style={styles.hero} importantForAccessibility="no-hide-descendants">
          <SectorIcon size={28} color={colors.accentDark} />
          <AppText variant="label" color="accentDark">
            {t('network.project.site', { name: project.name })}
          </AppText>
        </View>
        <AppText variant="heading" accessibilityRole="header">
          {project.name}
        </AppText>
        <Pressable
          onPress={onOpenCompany}
          accessibilityRole="link"
          style={styles.company}
          hitSlop={8}
        >
          <Avatar name={project.companyName} size={28} tone="accent" />
          <AppText variant="bodyStrong" color="primary" style={styles.flex}>
            {project.companyName}
          </AppText>
          <ChevronRight size={18} color={colors.primary} />
        </Pressable>
        <View style={styles.factGrid}>
          <Fact
            label={t('network.project.value')}
            value={formatCrore(project.valueCrore)}
          />
          <Fact label={t('network.project.capacity')} value={project.capacity} />
          <Fact
            label={t('network.project.stage')}
            value={t(`network.stages.${project.stage}`)}
          />
          <Fact label={t('network.project.timeline')} value={timeline} />
        </View>
        <View style={styles.progressLabels}>
          <AppText variant="label">{t('network.project.workDone')}</AppText>
          <AppText variant="label">{`${project.progress}%`}</AppText>
        </View>
        <ProgressBar percent={project.progress} />
      </Card>

      {project.needs.length > 0 ? (
        <View style={styles.section}>
          <SectionHeader
            title={t('network.project.needsTitle')}
            hint={t('network.project.applyDirectly')}
          />
          <Card>
            {project.needs.map(need => (
              <NeedRow key={need.id} need={need} />
            ))}
          </Card>
          <Button title={t('network.project.apply')} icon={Send} onPress={onApply} />
        </View>
      ) : null}

      {project.documents.length > 0 ? (
        <View style={styles.section}>
          <SectionHeader title={t('network.project.documentsTitle')} />
          <Card>
            {project.documents.map(document => (
              <View key={document.id} style={styles.document}>
                <IconTile icon={FileText} tone="accent" size={36} />
                <View style={styles.flex}>
                  <AppText variant="bodyStrong" numberOfLines={1}>
                    {document.name}
                  </AppText>
                  <AppText variant="caption" color="textSecondary">
                    {document.detail}
                  </AppText>
                </View>
              </View>
            ))}
          </Card>
        </View>
      ) : null}

      {project.contacts.length > 0 ? (
        <View style={styles.section}>
          <SectionHeader
            title={t('network.project.contactsTitle')}
            hint={t('network.companyAuthorised')}
          />
          <Card>
            {project.contacts.map(contact => (
              <ContactRow
                key={contact.id}
                contact={contact}
                onMeet={() => onMeet(contact.id)}
              />
            ))}
          </Card>
        </View>
      ) : null}
    </>
  );
}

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

/** "2027-01-01" -> "Jan 2027" in the user's language. */
function formatMonth(isoDate: string, locale: string): string {
  return parseIsoDate(isoDate).toLocaleDateString(locale, {
    month: 'short',
    year: 'numeric',
  });
}

const styles = StyleSheet.create({
  content: {
    gap: spacing.xl,
  },
  flex: {
    flex: 1,
  },
  summary: {
    gap: spacing.md,
  },
  hero: {
    height: 120,
    borderRadius: radius.md,
    backgroundColor: colors.accentSoft,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
  },
  company: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  factGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    rowGap: spacing.md,
  },
  fact: {
    width: '50%',
    paddingRight: spacing.sm,
  },
  progressLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  section: {
    gap: spacing.sm,
  },
  document: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.sm,
  },
});
