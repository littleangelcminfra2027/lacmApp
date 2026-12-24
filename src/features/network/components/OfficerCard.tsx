import { CalendarDays, Phone, ShieldCheck } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { AppText, Avatar, Badge, Button, Card } from '@/components';
import { spacing } from '@/theme';
import { callPhone } from '@/utils/contact';

import type { DirectoryEntry } from '../api/networkApi';

export interface OfficerCardProps {
  entry: DirectoryEntry;
  onRequestMeeting: () => void;
}

/** A listed company officer with their office contact (design 42). */
export function OfficerCard({ entry, onRequestMeeting }: OfficerCardProps) {
  const { t } = useTranslation();
  const { officer, companyName } = entry;
  return (
    <Card style={styles.card}>
      <View style={styles.top}>
        <Avatar name={officer.name} />
        <View style={styles.flex}>
          <AppText variant="bodyStrong">{officer.name}</AppText>
          <AppText variant="caption" color="textSecondary">
            {`${t(`network.directory.levels.${officer.level}.title`)} · ${companyName}`}
          </AppText>
          {officer.projectName ? (
            <AppText variant="caption" color="textMuted">
              {officer.projectName}
            </AppText>
          ) : null}
        </View>
      </View>
      <View style={styles.badges}>
        <Badge label={t('network.companyAuthorised')} tone="success" icon={ShieldCheck} />
        <Badge label={t('network.directory.officeContact')} />
      </View>
      <View style={styles.buttons}>
        <Button
          title={t('network.directory.officeContact')}
          icon={Phone}
          variant="secondary"
          size="md"
          onPress={() => callPhone(officer.phone)}
          style={styles.flex}
        />
        <Button
          title={t('network.requestMeeting')}
          icon={CalendarDays}
          size="md"
          onPress={onRequestMeeting}
          style={styles.flex}
        />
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
    gap: spacing.md,
  },
  flex: {
    flex: 1,
  },
  badges: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  buttons: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
});
