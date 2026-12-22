import {
  FileText,
  ShieldCheck,
  Star,
  Truck,
  UserRound,
  Wallet,
  type LucideIcon,
} from 'lucide-react-native';
import { Pressable, StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { AppText, IconTile } from '@/components';
import { useTimeAgo } from '@/hooks/useTimeAgo';
import { colors, spacing } from '@/theme';
import { formatShortDate } from '@/utils/date';
import { formatHour, formatRupees } from '@/utils/format';

import type { AppNotification, NotificationKind } from '../api/types';

const KIND_STYLE: Record<
  NotificationKind,
  { icon: LucideIcon; tone: 'primary' | 'accent' }
> = {
  quotesReceived: { icon: FileText, tone: 'primary' },
  bookingConfirmed: { icon: Truck, tone: 'accent' },
  newApplicants: { icon: UserRound, tone: 'primary' },
  wagesDue: { icon: Wallet, tone: 'accent' },
  verified: { icon: ShieldCheck, tone: 'primary' },
  rateWorker: { icon: Star, tone: 'accent' },
};

/** The title and line for a notification, in the user's language. */
function useNotificationText(notification: AppNotification): {
  title: string;
  body: string;
} {
  const { t, i18n } = useTranslation();
  switch (notification.kind) {
    case 'quotesReceived': {
      const { count, material, amount, shop } = notification.params;
      return {
        title: t('notifications.quotesReceived.title', {
          count,
          material: t(`products.${material}`),
        }),
        body: t('notifications.quotesReceived.body', {
          amount: formatRupees(amount),
          shop,
        }),
      };
    }
    case 'bookingConfirmed': {
      const { machine, owner, place, date, hour } = notification.params;
      return {
        title: t('notifications.bookingConfirmed.title', { machine }),
        body: t('notifications.bookingConfirmed.body', {
          owner,
          place,
          date: formatShortDate(date, i18n.language),
          time: formatHour(hour, i18n.language),
        }),
      };
    }
    case 'newApplicants': {
      const { count, names, job } = notification.params;
      return {
        title: t('notifications.newApplicants.title', { count }),
        body: t('notifications.newApplicants.body', { names, job }),
      };
    }
    case 'wagesDue': {
      const { amount, workers, siteName } = notification.params;
      return {
        title: t('notifications.wagesDue.title'),
        body: t('notifications.wagesDue.body', {
          amount: formatRupees(amount),
          count: workers,
          site: siteName,
        }),
      };
    }
    case 'verified':
      return {
        title: t('notifications.verified.title'),
        body: t('notifications.verified.body'),
      };
    case 'rateWorker': {
      const { name, work, area } = notification.params;
      return {
        title: t('notifications.rateWorker.title', { name }),
        body: t('notifications.rateWorker.body', { work, area }),
      };
    }
  }
}

export interface NotificationRowProps {
  notification: AppNotification;
  onPress: () => void;
}

/** One notification: icon, what happened, when, and a gold dot while unread. */
export function NotificationRow({ notification, onPress }: NotificationRowProps) {
  const { t } = useTranslation();
  const formatAgo = useTimeAgo();
  const { title, body } = useNotificationText(notification);
  const { icon, tone } = KIND_STYLE[notification.kind];
  const unread = notification.readAt === null;

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={unread ? t('notifications.unreadLabel', { title }) : title}
      accessibilityHint={body}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
    >
      <IconTile icon={icon} tone={tone} size={40} />
      <View style={styles.text}>
        <AppText variant="bodyStrong">{title}</AppText>
        <AppText variant="caption" color="textSecondary">
          {body}
        </AppText>
        <AppText variant="tiny" color="textMuted">
          {formatAgo(notification.createdAt)}
        </AppText>
      </View>
      {unread ? <View style={styles.dot} /> : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.md,
    paddingVertical: spacing.md,
  },
  pressed: {
    opacity: 0.7,
  },
  text: {
    flex: 1,
    gap: spacing.xxs,
  },
  dot: {
    width: 8,
    height: 8,
    marginTop: spacing.xs,
    borderRadius: 4,
    backgroundColor: colors.accent,
  },
});
