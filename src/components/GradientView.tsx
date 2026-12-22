import { useId } from 'react';
import { StyleSheet, View, type ViewProps } from 'react-native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';

type Direction = 'vertical' | 'horizontal' | 'diagonal';

export interface GradientViewProps extends ViewProps {
  colors: readonly [string, string, ...string[]];
  direction?: Direction;
}

const COORDINATES: Record<Direction, { x2: string; y2: string }> = {
  vertical: { x2: '0', y2: '1' },
  horizontal: { x2: '1', y2: '0' },
  diagonal: { x2: '1', y2: '1' },
};

/**
 * A view with a linear gradient background, drawn with react-native-svg so we
 * don't need another native module.
 */
export function GradientView({
  colors: stops,
  direction = 'diagonal',
  style,
  children,
  ...rest
}: GradientViewProps) {
  // useId() returns values like ":r1:", which are not valid SVG ids.
  const gradientId = `gradient${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  const { x2, y2 } = COORDINATES[direction];
  const lastIndex = stops.length - 1;

  return (
    <View style={[styles.container, style]} {...rest}>
      <Svg style={StyleSheet.absoluteFill} pointerEvents="none">
        <Defs>
          <LinearGradient id={gradientId} x1="0" y1="0" x2={x2} y2={y2}>
            {stops.map((color, index) => (
              <Stop key={color + index} offset={index / lastIndex} stopColor={color} />
            ))}
          </LinearGradient>
        </Defs>
        <Rect width="100%" height="100%" fill={`url(#${gradientId})`} />
      </Svg>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    overflow: 'hidden',
  },
});
