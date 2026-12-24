import { Check } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';
import Animated from 'react-native-reanimated';

import { colors, motion, radius, spacing } from '@/theme';

import { AppText } from './AppText';
import { Button } from './Button';
import { Card } from './Card';
import { Screen } from './Screen';

export interface DoneDetail {
  label: string;
  value: string;
}

export interface DoneAction {
  title: string;
  onPress: () => void;
}

export interface DoneViewProps {
  title: string;
  body: string;
  /** Label and value rows summing up what just happened. */
  details?: readonly DoneDetail[];
  primaryAction: DoneAction;
  secondaryAction?: DoneAction;
}

/**
 * Full-screen confirmation with a green tick, used by the "Done" screens
 * (design screens 68 to 80): worker hired, quote sent, order placed and so on.
 */
export function DoneView({
  title,
  body,
  details = [],
  primaryAction,
  secondaryAction,
}: DoneViewProps) {
  return (
    <Screen scroll backgroundColor={colors.surface} contentStyle={styles.content}>
      <Animated.View
        entering={motion.pop}
        style={styles.halo}
        importantForAccessibility="no-hide-descendants"
      >
        <View style={styles.tick}>
          <Check size={34} color={colors.textOnPrimary} strokeWidth={3} />
        </View>
      </Animated.View>
      <Animated.View entering={motion.enterUp.delay(120)} style={styles.texts}>
        <AppText variant="title" align="center" accessibilityRole="header">
          {title}
        </AppText>
        <AppText color="textSecondary" align="center">
          {body}
        </AppText>
      </Animated.View>

      {details.length > 0 ? (
        <Animated.View entering={motion.enterUp.delay(200)}>
          <Card style={styles.details}>
            {details.map((detail, index) => (
              <View
                key={detail.label}
                style={[styles.detailRow, index > 0 && styles.divider]}
                accessible
              >
                <AppText variant="caption" color="textSecondary">
                  {detail.label}
                </AppText>
                <AppText variant="label" style={styles.detailValue}>
                  {detail.value}
                </AppText>
              </View>
            ))}
          </Card>
        </Animated.View>
      ) : null}

      <View style={styles.actions}>
        <Button title={primaryAction.title} onPress={primaryAction.onPress} />
        {secondaryAction ? (
          <Button
            title={secondaryAction.title}
            onPress={secondaryAction.onPress}
            variant="outline"
          />
        ) : null}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    alignItems: 'stretch',
    gap: spacing.md,
    paddingTop: spacing.huge,
  },
  halo: {
    alignSelf: 'center',
    width: 96,
    height: 96,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primaryMuted,
    marginBottom: spacing.sm,
  },
  tick: {
    width: 68,
    height: 68,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primaryLight,
  },
  texts: {
    gap: spacing.md,
  },
  details: {
    marginTop: spacing.sm,
    paddingVertical: spacing.xs,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
    paddingVertical: spacing.md,
  },
  divider: {
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  detailValue: {
    flexShrink: 1,
    textAlign: 'right',
  },
  actions: {
    gap: spacing.md,
    marginTop: spacing.sm,
  },
});
