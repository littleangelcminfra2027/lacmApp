import { Phone, ShieldCheck } from 'lucide-react-native';
import { Pressable, StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { AppHeader, AppText, Avatar } from '@/components';
import { colors, spacing } from '@/theme';
import { callPhone } from '@/utils/contact';

import type { ChatPeer } from '../api/types';

export interface ChatHeaderProps {
  peer: ChatPeer;
  onBack: () => void;
}

/** Green header with the other person's name, verified tick and a call button. */
export function ChatHeader({ peer, onBack }: ChatHeaderProps) {
  const { t } = useTranslation();
  return (
    <AppHeader
      onBack={onBack}
      leading={
        <View style={styles.peer}>
          <Avatar name={peer.name} size={40} />
          <View style={styles.name}>
            <AppText
              variant="subheading"
              color="textOnPrimary"
              numberOfLines={1}
              accessibilityRole="header"
              style={styles.shrink}
            >
              {peer.name}
            </AppText>
            {peer.verified ? (
              <ShieldCheck
                size={16}
                color={colors.textOnPrimary}
                accessibilityLabel={t('common.verified')}
              />
            ) : null}
          </View>
        </View>
      }
      right={
        <Pressable
          onPress={() => callPhone(peer.phone)}
          hitSlop={12}
          accessibilityRole="button"
          accessibilityLabel={t('chat.callPeer', { name: peer.name })}
        >
          <Phone size={22} color={colors.textOnPrimary} />
        </Pressable>
      }
    />
  );
}

const styles = StyleSheet.create({
  peer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  name: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  shrink: {
    flexShrink: 1,
  },
});
