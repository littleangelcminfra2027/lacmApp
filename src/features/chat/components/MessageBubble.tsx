import { Check, CheckCheck, ImageIcon, MapPin } from 'lucide-react-native';
import { Image, Pressable, StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { AppText } from '@/components';
import { colors, radius, spacing } from '@/theme';
import { openMap } from '@/utils/contact';
import { formatClockTime } from '@/utils/format';

import type { ChatMessage } from '../api/types';

export interface MessageBubbleProps {
  message: ChatMessage;
}

const MAP_GRID_LINES = 5;

/** One message in a chat: text, a shared location or a photo. */
export function MessageBubble({ message }: MessageBubbleProps) {
  const { t, i18n } = useTranslation();
  const mine = message.fromMe;
  const time = formatClockTime(message.sentAt, i18n.language);
  const textColor = mine ? 'textOnPrimary' : 'textPrimary';
  const description =
    message.kind === 'text'
      ? message.body
      : message.kind === 'location'
      ? t('chat.locationLabel', { place: message.label })
      : t('chat.photoLabel', { caption: message.caption });

  return (
    <View
      style={[styles.bubble, mine ? styles.mine : styles.theirs]}
      accessible
      accessibilityLabel={t(mine ? 'chat.sentLabel' : 'chat.receivedLabel', {
        message: description,
        time,
      })}
    >
      {message.kind === 'text' ? (
        <AppText color={textColor}>{message.body}</AppText>
      ) : null}

      {message.kind === 'location' ? (
        <Pressable
          onPress={() => openMap(message.label)}
          accessibilityRole="link"
          accessibilityLabel={t('chat.openMap', { place: message.label })}
          style={styles.attachment}
        >
          <View style={styles.map} importantForAccessibility="no-hide-descendants">
            {Array.from({ length: MAP_GRID_LINES }, (_, index) => (
              <View
                key={`row-${index}`}
                style={[
                  styles.gridRow,
                  { top: `${((index + 1) * 100) / (MAP_GRID_LINES + 1)}%` },
                ]}
              />
            ))}
            {Array.from({ length: MAP_GRID_LINES }, (_, index) => (
              <View
                key={`col-${index}`}
                style={[
                  styles.gridColumn,
                  { left: `${((index + 1) * 100) / (MAP_GRID_LINES + 1)}%` },
                ]}
              />
            ))}
            <MapPin size={32} color={colors.danger} />
          </View>
          <AppText variant="label" color={textColor} numberOfLines={2}>
            {message.label}
          </AppText>
        </Pressable>
      ) : null}

      {message.kind === 'photo' ? (
        message.url ? (
          <Image
            source={{ uri: message.url }}
            style={styles.photo}
            accessibilityIgnoresInvertColors
          />
        ) : (
          <View
            style={styles.photoPlaceholder}
            importantForAccessibility="no-hide-descendants"
          >
            <ImageIcon size={24} color={colors.accentDark} />
            <AppText variant="label" color="accentDark" align="center">
              {message.caption}
            </AppText>
          </View>
        )
      ) : null}

      <View style={styles.meta}>
        <AppText
          variant="tiny"
          color={mine ? 'textOnPrimary' : 'textMuted'}
          style={styles.time}
        >
          {time}
        </AppText>
        {mine ? (
          message.readAt ? (
            <CheckCheck size={14} color={colors.textOnPrimary} />
          ) : (
            <Check size={14} color={colors.textOnPrimary} />
          )
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  bubble: {
    maxWidth: '82%',
    borderRadius: radius.lg,
    padding: spacing.md,
    gap: spacing.xs,
  },
  mine: {
    alignSelf: 'flex-end',
    backgroundColor: colors.primary,
    borderBottomRightRadius: radius.sm,
  },
  theirs: {
    alignSelf: 'flex-start',
    backgroundColor: colors.surface,
    borderBottomLeftRadius: radius.sm,
  },
  attachment: {
    gap: spacing.sm,
  },
  map: {
    width: 220,
    maxWidth: '100%',
    aspectRatio: 2,
    borderRadius: radius.md,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  gridRow: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 2,
    backgroundColor: colors.surface,
  },
  gridColumn: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    width: 2,
    backgroundColor: colors.surface,
  },
  photo: {
    width: 200,
    maxWidth: '100%',
    aspectRatio: 4 / 3,
    borderRadius: radius.md,
  },
  photoPlaceholder: {
    width: 200,
    maxWidth: '100%',
    aspectRatio: 4 / 3,
    borderRadius: radius.md,
    backgroundColor: colors.accentSoft,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    padding: spacing.sm,
  },
  meta: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: spacing.xxs,
  },
  time: {
    opacity: 0.8,
  },
});
