import { ChevronRight, Inbox } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { AppText, Card, IconTile } from '@/components';
import { colors, spacing } from '@/theme';

import { useRequests } from '../hooks/useProvider';

/** Home card that opens the requests inbox for workers, owners and suppliers. */
export function RequestsBanner({ onPress }: { onPress: () => void }) {
  const { t } = useTranslation();
  const requests = useRequests();
  const newCount = (requests.data ?? []).filter(
    request => request.status === 'new',
  ).length;

  return (
    <Card
      onPress={onPress}
      style={styles.card}
      accessibilityLabel={t('provider.inboxTitle')}
    >
      <IconTile icon={Inbox} tone="solidPrimary" size={44} />
      <View style={styles.text}>
        <AppText variant="subheading">
          {newCount > 0
            ? t('provider.newRequests', { count: newCount })
            : t('provider.inboxTitle')}
        </AppText>
        <AppText variant="caption" color="textSecondary">
          {t('provider.bannerHint')}
        </AppText>
      </View>
      <ChevronRight size={20} color={colors.textMuted} />
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  text: {
    flex: 1,
    gap: spacing.xxs,
  },
});
