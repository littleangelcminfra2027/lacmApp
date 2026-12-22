import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { AppText, Card, IconTile, RadioMark } from '@/components';
import { spacing } from '@/theme';
import type { UserRole } from '@/types/user';

import { ROLE_ICONS } from '../constants/roles';

export interface RoleOptionProps {
  role: UserRole;
  selected: boolean;
  onSelect: (role: UserRole) => void;
}

export function RoleOption({ role, selected, onSelect }: RoleOptionProps) {
  const { t } = useTranslation();
  const name = t(`role.${role}.name`);

  return (
    <Card
      onPress={() => onSelect(role)}
      selected={selected}
      accessibilityLabel={name}
      style={styles.card}
    >
      <IconTile icon={ROLE_ICONS[role]} tone={selected ? 'solidPrimary' : 'accent'} />
      <View style={styles.text}>
        <AppText variant="bodyStrong">{name}</AppText>
        <AppText variant="caption" color="textSecondary">
          {t(`role.${role}.description`)}
        </AppText>
      </View>
      <RadioMark selected={selected} />
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.md,
  },
  text: {
    flex: 1,
    gap: spacing.xxs,
  },
});
