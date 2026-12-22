import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText, Card } from '@/components';
import { spacing } from '@/theme';

export interface FormSectionProps {
  title: string;
  /** Short green text on the right of the title, e.g. "2/5 selected". */
  hint?: string;
  children: ReactNode;
}

/** A titled white card that groups related fields in a form. */
export function FormSection({ title, hint, children }: FormSectionProps) {
  return (
    <View style={styles.section}>
      <View style={styles.title}>
        <AppText variant="subheading" accessibilityRole="header">
          {title}
        </AppText>
        {hint ? (
          <AppText variant="label" color="success">
            {hint}
          </AppText>
        ) : null}
      </View>
      <Card style={styles.card}>{children}</Card>
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    gap: spacing.sm,
  },
  title: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  card: {
    gap: spacing.md,
  },
});
