import { BellRing, SlidersHorizontal } from 'lucide-react-native';
import { FlatList, Pressable, StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import {
  AnimatedListItem,
  AppHeader,
  AppText,
  Button,
  Card,
  EmptyState,
  IconTile,
  SkeletonList,
} from '@/components';
import { useTimeAgo } from '@/hooks/useTimeAgo';
import type { RootStackScreenProps } from '@/navigation/types';
import { colors, radius, spacing } from '@/theme';

import type { LiveRequirement } from '../api/types';
import { NEED_ICONS } from '../constants/network';
import { useAlertSettings } from '../hooks/useAlertSettings';
import { useLiveRequirements } from '../hooks/useNetwork';

type Props = RootStackScreenProps<'LiveRequirements'>;

/** New needs that match the user's alert settings (design 43). */
export function LiveRequirementsScreen({ navigation }: Props) {
  const { t } = useTranslation();
  const formatAgo = useTimeAgo();
  const settings = useAlertSettings();
  const { data, isPending, isError, refetch } = useLiveRequirements({
    kinds: settings.kinds,
    distanceKm: settings.distanceKm,
  });
  const openSettings = () => navigation.navigate('AlertSettings');

  const renderItem = ({ item, index }: { item: LiveRequirement; index: number }) => {
    const { need, project } = item;
    return (
      <AnimatedListItem index={index}>
        <Card style={styles.card}>
          <View style={styles.top}>
            <IconTile icon={NEED_ICONS[need.kind]} tone="accent" size={40} />
            <View style={styles.flex}>
              <View style={styles.titleRow}>
                <AppText variant="bodyStrong" style={styles.flex}>
                  {t('network.live.needed', { count: need.quantity, title: need.title })}
                </AppText>
                <AppText variant="caption" color="textMuted">
                  {formatAgo(need.postedAt)}
                </AppText>
              </View>
              <AppText variant="caption" color="textSecondary">
                {`${project.name} · ${project.companyName}`}
              </AppText>
              <AppText variant="label">{need.detail}</AppText>
            </View>
          </View>
          <View style={styles.buttons}>
            <Button
              title={t('network.live.view')}
              variant="secondary"
              size="md"
              onPress={() =>
                navigation.navigate('ProjectDetail', { projectId: project.id })
              }
              style={styles.flex}
            />
            <Button
              title={t('network.live.apply')}
              size="md"
              onPress={() =>
                navigation.navigate('ApplyForWork', { projectId: project.id })
              }
              style={styles.flex}
            />
          </View>
        </Card>
      </AnimatedListItem>
    );
  };

  return (
    <View style={styles.screen}>
      <AppHeader
        title={t('network.live.title')}
        subtitle={t('network.live.subtitle')}
        onBack={navigation.goBack}
        right={
          <Pressable
            onPress={openSettings}
            hitSlop={12}
            accessibilityRole="button"
            accessibilityLabel={t('network.alerts.title')}
          >
            <SlidersHorizontal size={22} color={colors.textOnPrimary} />
          </Pressable>
        }
      />
      <View style={styles.banner}>
        <View style={styles.dot} />
        <AppText variant="caption" color="textSecondary">
          {settings.distanceKm === null
            ? t('network.live.matchingAllIndia')
            : t('network.live.matchingWithin', { km: settings.distanceKm })}
        </AppText>
      </View>

      {isPending ? (
        <SkeletonList />
      ) : isError ? (
        <EmptyState
          icon={BellRing}
          title={t('network.loadFailed')}
          actionLabel={t('common.retry')}
          onAction={() => refetch()}
        />
      ) : (
        <FlatList
          data={data}
          keyExtractor={item => item.need.id}
          contentContainerStyle={styles.list}
          renderItem={renderItem}
          ListEmptyComponent={
            <EmptyState
              icon={BellRing}
              title={t('network.live.emptyTitle')}
              body={t('network.live.emptyBody')}
              actionLabel={t('network.live.changeAlerts')}
              onAction={openSettings}
            />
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
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: radius.pill,
    backgroundColor: colors.success,
  },
  list: {
    padding: spacing.lg,
    gap: spacing.md,
  },
  card: {
    gap: spacing.md,
  },
  top: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  titleRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    alignItems: 'flex-start',
  },
  buttons: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
});
