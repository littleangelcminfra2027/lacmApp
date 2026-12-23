import { BellOff } from 'lucide-react-native';
import { Pressable, StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import {
  AnimatedListItem,
  AppHeader,
  AppText,
  Card,
  EmptyState,
  LoadingView,
  Screen,
} from '@/components';
import type { RootStackScreenProps } from '@/navigation/types';
import { colors, spacing } from '@/theme';

import type { AppNotification } from '../api/types';
import { NotificationRow } from '../components/NotificationRow';
import { useMarkRead, useNotifications } from '../hooks/useNotifications';
import { groupByDay } from '../utils/groupByDay';

type Props = RootStackScreenProps<'Notifications'>;

/** "Notifications" (design screen 82): today's and earlier, newest first. */
export function NotificationsScreen({ navigation }: Props) {
  const { t } = useTranslation();
  const notifications = useNotifications();
  const markRead = useMarkRead();
  const hasUnread = (notifications.data ?? []).some(item => item.readAt === null);

  const open = (notification: AppNotification) => {
    if (notification.readAt === null) {
      markRead.mutate([notification.id]);
    }
    switch (notification.kind) {
      case 'quotesReceived': {
        const { requestId } = notification.params;
        if (requestId) {
          navigation.navigate('CompareQuotes', { requestId });
        } else {
          navigation.navigate('Materials');
        }
        return;
      }
      case 'bookingConfirmed':
        navigation.navigate('Main', { screen: 'Sites' });
        return;
      case 'newApplicants':
        navigation.navigate('MyJobs');
        return;
      case 'wagesDue':
        navigation.navigate('WageTracker', {
          siteId: notification.params.siteId,
          siteName: notification.params.siteName,
        });
        return;
      case 'verified':
        navigation.navigate('Main', { screen: 'Profile' });
        return;
      case 'rateWorker':
        navigation.navigate('RateReview', notification.params);
        return;
    }
  };

  const renderGroup = (title: string, items: AppNotification[], offset: number) =>
    items.length > 0 ? (
      <View style={styles.group}>
        <AppText variant="subheading" accessibilityRole="header">
          {title}
        </AppText>
        <Card style={styles.list}>
          {items.map((notification, index) => (
            <AnimatedListItem
              key={notification.id}
              index={offset + index}
              style={index > 0 ? styles.divider : undefined}
            >
              <NotificationRow
                notification={notification}
                onPress={() => open(notification)}
              />
            </AnimatedListItem>
          ))}
        </Card>
      </View>
    ) : null;

  const renderBody = () => {
    if (notifications.isPending) {
      return <LoadingView />;
    }
    if (notifications.isError) {
      return (
        <EmptyState
          icon={BellOff}
          title={t('notifications.loadFailed')}
          actionLabel={t('common.retry')}
          onAction={() => {
            void notifications.refetch();
          }}
        />
      );
    }
    if (notifications.data.length === 0) {
      return (
        <EmptyState
          icon={BellOff}
          title={t('notifications.emptyTitle')}
          body={t('notifications.emptyBody')}
        />
      );
    }
    const { today, earlier } = groupByDay(notifications.data);
    return (
      <>
        {renderGroup(t('notifications.today'), today, 0)}
        {renderGroup(t('notifications.earlier'), earlier, today.length)}
      </>
    );
  };

  return (
    <Screen
      scroll
      edges={['bottom']}
      header={
        <AppHeader
          title={t('notifications.title')}
          onBack={navigation.goBack}
          right={
            hasUnread ? (
              <Pressable
                onPress={() => markRead.mutate(undefined)}
                hitSlop={10}
                accessibilityRole="button"
                disabled={markRead.isPending}
              >
                <AppText variant="label" color="accent">
                  {t('notifications.markAllRead')}
                </AppText>
              </Pressable>
            ) : undefined
          }
        />
      }
      contentStyle={styles.content}
    >
      {renderBody()}
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: spacing.lg,
  },
  group: {
    gap: spacing.sm,
  },
  list: {
    paddingVertical: spacing.xs,
  },
  divider: {
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
});
