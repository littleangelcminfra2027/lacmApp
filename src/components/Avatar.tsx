import { StyleSheet, View } from 'react-native';

import { colors, radius } from '@/theme';
import { initials } from '@/utils/format';

import { AppText } from './AppText';

export interface AvatarProps {
  name: string;
  size?: number;
  tone?: 'primary' | 'accent';
}

/** Round badge with a person's initials, used until profile photos exist. */
export function Avatar({ name, size = 48, tone = 'primary' }: AvatarProps) {
  const isPrimary = tone === 'primary';
  return (
    <View
      style={[
        styles.circle,
        {
          width: size,
          height: size,
          backgroundColor: isPrimary ? colors.primarySoft : colors.accentSoft,
        },
      ]}
      importantForAccessibility="no-hide-descendants"
    >
      <AppText
        variant={size >= 48 ? 'subheading' : 'label'}
        color={isPrimary ? 'primary' : 'accentDark'}
      >
        {initials(name)}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  circle: {
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
