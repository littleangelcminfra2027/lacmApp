import {
  CircleHelp,
  Hammer,
  Mic,
  Package,
  Phone,
  Plus,
  SlidersHorizontal,
  Truck,
} from 'lucide-react-native';
import type { LucideIcon } from 'lucide-react-native';
import type { ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { AppHeader, AppText, Card, IconTile, Logo } from '@/components';
import { SUPPORT_PHONE } from '@/config/constants';
import { LanguagePill } from '@/features/language';
import { NotificationBell } from '@/features/notifications';
import { colors, radius, shadows, spacing } from '@/theme';
import { callPhone } from '@/utils/contact';

export interface SimpleHomeViewProps {
  onSearch: () => void;
  onPostJob: () => void;
  onSwitchToFull: () => void;
  onOpenMachines: () => void;
  onOpenMaterials: () => void;
  onOpenNotifications: () => void;
  /** Shown at the top of the page, e.g. a provider's requests card. */
  banner?: ReactNode;
}

interface BigTileProps {
  icon: LucideIcon;
  title: string;
  hint: string;
  onPress: () => void;
  highlighted?: boolean;
}

function BigTile({ icon, title, hint, onPress, highlighted = false }: BigTileProps) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={title}
      style={({ pressed }) => [
        styles.tile,
        highlighted && styles.tileHighlighted,
        pressed && styles.pressed,
      ]}
    >
      <IconTile icon={icon} tone={highlighted ? 'accent' : 'primary'} size={48} />
      <AppText variant="heading">{title}</AppText>
      <AppText variant="caption" color={highlighted ? 'textPrimary' : 'textSecondary'}>
        {hint}
      </AppText>
    </Pressable>
  );
}

/** Bigger buttons and fewer choices for first-time users (design screens 13 and 14). */
export function SimpleHomeView({
  onSearch,
  onPostJob,
  onSwitchToFull,
  onOpenMachines,
  onOpenMaterials,
  onOpenNotifications,
  banner,
}: SimpleHomeViewProps) {
  const { t } = useTranslation();

  return (
    <View style={styles.flex}>
      <AppHeader
        rounded
        leading={
          <View style={styles.brand}>
            <Logo size="sm" framed />
            <AppText variant="subheading" color="textOnPrimary">
              {t('common.appName')}
            </AppText>
          </View>
        }
        right={
          <View style={styles.headerActions}>
            <NotificationBell onPress={onOpenNotifications} />
            <LanguagePill showName />
          </View>
        }
      >
        <View style={styles.greeting}>
          <AppText variant="title" color="textOnPrimary">
            {t('simpleHome.greetingNoName')}
          </AppText>
          <AppText variant="body" color="textOnPrimary">
            {t('simpleHome.question')}
          </AppText>
        </View>
      </AppHeader>

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {banner}
        <Card
          onPress={onSearch}
          style={styles.micCard}
          accessibilityLabel={t('simpleHome.micTitle')}
        >
          <View style={styles.micButton}>
            <Mic size={26} color={colors.textPrimary} />
          </View>
          <View style={styles.flexShrink}>
            <AppText variant="subheading">{t('simpleHome.micTitle')}</AppText>
            <AppText variant="caption" color="textSecondary">
              {t('simpleHome.micExample')}
            </AppText>
          </View>
        </Card>

        <View style={styles.grid}>
          <BigTile
            icon={Hammer}
            title={t('simpleHome.workers')}
            hint={t('simpleHome.workersHint')}
            onPress={onSearch}
          />
          <BigTile
            icon={Truck}
            title={t('simpleHome.machines')}
            hint={t('simpleHome.machinesHint')}
            onPress={onOpenMachines}
          />
          <BigTile
            icon={Package}
            title={t('simpleHome.materials')}
            hint={t('simpleHome.materialsHint')}
            onPress={onOpenMaterials}
          />
          <BigTile
            icon={Plus}
            title={t('simpleHome.postJob')}
            hint={t('simpleHome.postJobHint')}
            onPress={onPostJob}
            highlighted
          />
        </View>

        <Card style={styles.helpCard}>
          <IconTile icon={CircleHelp} size={40} />
          <View style={styles.flexShrink}>
            <AppText variant="bodyStrong">{t('simpleHome.helpTitle')}</AppText>
            <AppText variant="caption" color="textSecondary">
              {t('simpleHome.helpHours')}
            </AppText>
          </View>
          <Pressable
            onPress={() => callPhone(SUPPORT_PHONE)}
            accessibilityRole="button"
            accessibilityLabel={t('simpleHome.helpTitle')}
            style={styles.callButton}
          >
            <Phone size={20} color={colors.textOnPrimary} />
          </Pressable>
        </Card>

        <Pressable
          onPress={onSwitchToFull}
          style={styles.switchRow}
          accessibilityRole="button"
        >
          <SlidersHorizontal size={16} color={colors.primary} />
          <AppText variant="label" color="primary">
            {t('simpleHome.fullView')}
          </AppText>
        </Pressable>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  flex: {
    flex: 1,
    backgroundColor: colors.background,
  },
  flexShrink: {
    flex: 1,
  },
  brand: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  greeting: {
    marginTop: spacing.lg,
    gap: spacing.xxs,
  },
  content: {
    padding: spacing.lg,
    gap: spacing.lg,
    paddingBottom: spacing.huge,
  },
  micCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.lg,
  },
  micButton: {
    width: 56,
    height: 56,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.accent,
    ...shadows.raised,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
  },
  tile: {
    width: '47%',
    flexGrow: 1,
    minHeight: 160,
    padding: spacing.lg,
    gap: spacing.sm,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    ...shadows.card,
  },
  tileHighlighted: {
    backgroundColor: colors.accent,
    borderColor: colors.accent,
  },
  pressed: {
    opacity: 0.85,
  },
  helpCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  callButton: {
    width: 44,
    height: 44,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primaryLight,
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingVertical: spacing.sm,
  },
});
