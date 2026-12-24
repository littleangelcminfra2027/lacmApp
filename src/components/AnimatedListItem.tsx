import type { ReactNode } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';
import Animated from 'react-native-reanimated';

import { listItemEntering, motion } from '@/theme';

export interface AnimatedListItemProps {
  /** Position in the list; only the first rows animate in. */
  index: number;
  children: ReactNode;
  /**
   * Fade the row out and slide the rows below up when it leaves. Use it in
   * lists drawn with map(); FlatList rows should leave it off.
   */
  animateRemoval?: boolean;
  style?: StyleProp<ViewStyle>;
}

/** Wraps a list row so it rises into place when the list first shows. */
export function AnimatedListItem({
  index,
  children,
  animateRemoval = false,
  style,
}: AnimatedListItemProps) {
  return (
    <Animated.View
      entering={listItemEntering(index)}
      exiting={animateRemoval ? motion.exit : undefined}
      layout={animateRemoval ? motion.layout : undefined}
      style={style}
    >
      {children}
    </Animated.View>
  );
}
