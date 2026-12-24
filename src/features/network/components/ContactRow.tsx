import { Pressable, StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { AppText, Avatar } from '@/components';
import { spacing } from '@/theme';
import { callPhone } from '@/utils/contact';

import type { OfficeContact } from '../api/types';

export interface ContactRowProps {
  contact: OfficeContact;
  /** Shows "Meet" (ask for a meeting) instead of "Call". */
  onMeet?: () => void;
}

/** An office contact the company shared, with a button to call or ask for a meeting. */
export function ContactRow({ contact, onMeet }: ContactRowProps) {
  const { t } = useTranslation();
  return (
    <View style={styles.row}>
      <Avatar name={contact.title} size={40} />
      <View style={styles.text}>
        <AppText variant="bodyStrong">{contact.title}</AppText>
        <AppText variant="caption" color="textSecondary">
          {contact.purpose}
        </AppText>
      </View>
      <Pressable
        onPress={onMeet ?? (() => callPhone(contact.phone))}
        hitSlop={8}
        accessibilityRole="button"
        accessibilityLabel={t(onMeet ? 'network.meetContact' : 'network.callContact', {
          name: contact.title,
        })}
      >
        <AppText variant="label" color="primary">
          {onMeet ? t('network.meet') : t('common.call')}
        </AppText>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.sm,
  },
  text: {
    flex: 1,
  },
});
