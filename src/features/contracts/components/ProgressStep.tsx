import { CheckCircle2, Circle, Clock } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components';
import { colors, spacing } from '@/theme';

export type ProgressStepState = 'done' | 'waiting' | 'todo';

export interface ProgressStepProps {
  title: string;
  detail?: string;
  state: ProgressStepState;
  /** False on the last step, so no line hangs below it. */
  connected: boolean;
}

const ICONS = { done: CheckCircle2, waiting: Clock, todo: Circle } as const;
const ICON_COLORS = {
  done: colors.success,
  waiting: colors.accentDark,
  todo: colors.textMuted,
} as const;

/** One step on a work order's progress list (design 67). */
export function ProgressStep({ title, detail, state, connected }: ProgressStepProps) {
  const Icon = ICONS[state];
  return (
    <View style={styles.row}>
      <View style={styles.rail}>
        <Icon size={20} color={ICON_COLORS[state]} />
        {connected ? <View style={styles.line} /> : null}
      </View>
      <View style={styles.texts}>
        <AppText
          variant="bodyStrong"
          color={state === 'todo' ? 'textMuted' : 'textPrimary'}
        >
          {title}
        </AppText>
        {detail ? (
          <AppText variant="caption" color="textSecondary">
            {detail}
          </AppText>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  rail: {
    alignItems: 'center',
  },
  line: {
    flex: 1,
    width: 2,
    marginVertical: spacing.xs,
    backgroundColor: colors.border,
  },
  texts: {
    flex: 1,
    paddingBottom: spacing.md,
  },
});
