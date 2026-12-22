import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { AppText, Avatar, Button, Card } from '@/components';
import { FLEET_ITEMS } from '@/features/network';
import { spacing } from '@/theme';

import type { VendorApplication } from '../api/types';

export interface VendorApplicationCardProps {
  application: VendorApplication;
  onDecline: () => void;
  onShortlist: () => void;
  /** True while a decision on this vendor is being sent. */
  busy: boolean;
}

/** A vendor waiting for a decision, with what they offer (design 46). */
export function VendorApplicationCard({
  application,
  onDecline,
  onShortlist,
  busy,
}: VendorApplicationCardProps) {
  const { t } = useTranslation();
  const fleet = FLEET_ITEMS.filter(item => application.fleet[item] > 0).map(item =>
    t(`companyDashboard.fleet.${item}`, { count: application.fleet[item] }),
  );
  const offer =
    fleet.length > 0
      ? fleet.join(', ')
      : application.supplies
          .map(supply => t(`network.vendor.supplies.${supply}`))
          .join(', ');

  return (
    <Card style={styles.card}>
      <View style={styles.top}>
        <Avatar name={application.businessName} size={44} tone="accent" />
        <View style={styles.flex}>
          <AppText variant="bodyStrong">{application.businessName}</AppText>
          <AppText variant="caption" color="textSecondary">
            {t('companyDashboard.vendorOffer', {
              offer,
              place: application.baseLocation,
            })}
          </AppText>
        </View>
      </View>
      <View style={styles.actions}>
        <View style={styles.flex}>
          <Button
            title={t('companyDashboard.decline')}
            variant="outline"
            size="md"
            onPress={onDecline}
            disabled={busy}
            accessibilityLabel={t('companyDashboard.declineVendor', {
              vendor: application.businessName,
            })}
          />
        </View>
        <View style={styles.flex}>
          <Button
            title={t('companyDashboard.shortlist')}
            size="md"
            onPress={onShortlist}
            disabled={busy}
            accessibilityLabel={t('companyDashboard.shortlistVendor', {
              vendor: application.businessName,
            })}
          />
        </View>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: spacing.md,
  },
  top: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  flex: {
    flex: 1,
  },
  actions: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
});
