import {
  CalendarDays,
  Check,
  Clock,
  FileText,
  MapPin,
  Phone,
  Send,
  Truck,
  UserCheck,
  UserRound,
  Zap,
  type LucideIcon,
} from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { AppText, Badge, Button, Card } from '@/components';
import { colors, spacing } from '@/theme';
import { daysFromToday, formatShortDate } from '@/utils/date';
import { formatDistanceKm, formatHour, formatRupees } from '@/utils/format';

import type { ProviderRequest } from '../api/types';
import type { RequestKind } from '../constants/provider';
import { receivedAgo } from '../utils/receivedAgo';

const KIND_STYLE: Record<RequestKind, { icon: LucideIcon; tone: 'accent' | 'success' }> =
  {
    job: { icon: Zap, tone: 'accent' },
    hire: { icon: UserCheck, tone: 'success' },
    booking: { icon: Truck, tone: 'accent' },
    quote: { icon: FileText, tone: 'success' },
  };

export interface RequestCardProps {
  request: ProviderRequest;
  onAccept: () => void;
  onDecline: () => void;
  onSendQuote: () => void;
  onCall: () => void;
  /** True while this card's answer is being saved. */
  busy?: boolean;
}

function InfoLine({ icon: Icon, text }: { icon: LucideIcon; text: string }) {
  return (
    <View style={styles.line}>
      <Icon size={15} color={colors.textMuted} />
      <AppText variant="caption" color="textSecondary" style={styles.flex}>
        {text}
      </AppText>
    </View>
  );
}

/** One request in the provider's inbox (design screen 32). */
export function RequestCard({
  request,
  onAccept,
  onDecline,
  onSendQuote,
  onCall,
  busy = false,
}: RequestCardProps) {
  const { t, i18n } = useTranslation();
  const { icon, tone } = KIND_STYLE[request.kind];

  const day = (isoDate: string) => {
    const offset = daysFromToday(isoDate);
    if (offset === 0) {
      return t('provider.today');
    }
    if (offset === 1) {
      return t('provider.tomorrow');
    }
    return formatShortDate(isoDate, i18n.language);
  };

  const ago = receivedAgo(request.receivedAt);
  const agoText =
    ago.unit === 'justNow' || ago.unit === 'yesterday'
      ? t(`provider.received.${ago.unit}`)
      : t(`provider.received.${ago.unit}`, { count: ago.count });

  const customer =
    request.customerRating === null
      ? request.customerName
      : t('provider.customerRated', {
          name: request.customerName,
          rating: request.customerRating.toFixed(1),
        });

  const whenLine = (): { icon: LucideIcon; text: string } => {
    switch (request.kind) {
      case 'job':
        return {
          icon: CalendarDays,
          text: t('provider.when.job', {
            date: day(request.startDate),
            rate: formatRupees(request.dailyRate),
          }),
        };
      case 'hire':
        return {
          icon: Clock,
          text: t('provider.when.timed', {
            date: day(request.startDate),
            time: formatHour(request.startHour, i18n.language),
            duration: t('provider.duration.day', { count: request.days }),
          }),
        };
      case 'booking':
        return {
          icon: Clock,
          text: t('provider.when.timed', {
            date: day(request.startDate),
            time: formatHour(request.startHour, i18n.language),
            duration: t(`provider.duration.${request.unit}`, { count: request.quantity }),
          }),
        };
      case 'quote':
        return {
          icon: CalendarDays,
          text: t('provider.when.quote', {
            date: formatShortDate(request.dueDate, i18n.language),
          }),
        };
    }
  };
  const when = whenLine();

  const renderActions = () => {
    if (request.status === 'accepted' || request.status === 'quoted') {
      const label =
        request.kind === 'quote' && request.quotedTotal !== null
          ? t('provider.quoteSent', { amount: formatRupees(request.quotedTotal) })
          : t('provider.accepted');
      return (
        <View style={styles.actions}>
          <View style={styles.answered}>
            <Badge label={label} tone="success" icon={Check} />
          </View>
          <Button
            title={t('provider.callCustomer')}
            onPress={onCall}
            variant="secondary"
            size="md"
            icon={Phone}
            style={styles.flex}
          />
        </View>
      );
    }
    if (request.kind === 'quote') {
      return (
        <View style={styles.actions}>
          <Button
            title={t('common.call')}
            onPress={onCall}
            variant="outline"
            size="md"
            icon={Phone}
            style={styles.flex}
          />
          <Button
            title={t('provider.sendQuote')}
            onPress={onSendQuote}
            size="md"
            icon={Send}
            style={styles.flex}
          />
        </View>
      );
    }
    return (
      <View style={styles.actions}>
        <Button
          title={t('provider.decline')}
          onPress={onDecline}
          variant="outline"
          size="md"
          disabled={busy}
          style={styles.flex}
        />
        <Button
          title={t('provider.accept')}
          onPress={onAccept}
          size="md"
          icon={Check}
          loading={busy}
          style={styles.flex}
        />
      </View>
    );
  };

  return (
    <Card style={styles.card}>
      <View style={styles.top}>
        <Badge label={t(`provider.kinds.${request.kind}`)} tone={tone} icon={icon} />
        {request.status === 'new' ? <View style={styles.dot} /> : null}
        <AppText variant="caption" color="textMuted" style={styles.ago}>
          {agoText}
        </AppText>
      </View>
      <AppText variant="subheading">{request.title}</AppText>
      <View style={styles.lines}>
        <InfoLine icon={UserRound} text={customer} />
        {request.kind === 'booking' ? (
          <InfoLine
            icon={Truck}
            text={t('provider.bookingMachine', {
              machine: request.machineTitle,
              amount: formatRupees(request.estimate),
            })}
          />
        ) : null}
        <InfoLine
          icon={MapPin}
          text={t('provider.areaDistance', {
            area: request.area,
            distance: formatDistanceKm(request.distanceKm),
          })}
        />
        <InfoLine icon={when.icon} text={when.text} />
      </View>
      {renderActions()}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: spacing.sm,
  },
  top: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.accent,
  },
  ago: {
    marginLeft: 'auto',
  },
  lines: {
    gap: spacing.xs,
  },
  line: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginTop: spacing.xs,
  },
  answered: {
    flex: 1,
  },
  flex: {
    flex: 1,
  },
});
