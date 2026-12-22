import { Heart } from 'lucide-react-native';
import { Pressable } from 'react-native';
import Animated, {
  ReduceMotion,
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { useTranslation } from 'react-i18next';

import { colors, DURATION } from '@/theme';

import type { SavedItem, SavedKind } from '../api/types';
import { useIsSaved, useToggleSaved } from '../hooks/useSaved';

const BOUNCE = { duration: DURATION.fast / 2, reduceMotion: ReduceMotion.System };

export interface SaveButtonProps<K extends SavedKind> {
  kind: K;
  item: SavedItem<K>;
  /** The name read out by screen readers, e.g. the worker's name. */
  name: string;
  /** White outline for green headers; grey on white cards. */
  tone?: 'onLight' | 'onDark';
  size?: number;
}

/** Heart that saves or unsaves a worker, machine or shop, with a little bounce. */
export function SaveButton<K extends SavedKind>({
  kind,
  item,
  name,
  tone = 'onLight',
  size = 22,
}: SaveButtonProps<K>) {
  const { t } = useTranslation();
  const saved = useIsSaved(kind, item.id);
  const toggle = useToggleSaved(kind);
  const scale = useSharedValue(1);
  const animatedStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

  const press = () => {
    scale.value = withSequence(withTiming(1.3, BOUNCE), withTiming(1, BOUNCE));
    toggle(item);
  };

  const outline = tone === 'onDark' ? colors.textOnPrimary : colors.textMuted;

  return (
    <Pressable
      onPress={press}
      hitSlop={12}
      accessibilityRole="button"
      accessibilityLabel={saved ? t('saved.unsave', { name }) : t('saved.save', { name })}
      accessibilityState={{ selected: saved }}
    >
      <Animated.View style={animatedStyle}>
        <Heart
          size={size}
          color={saved ? colors.danger : outline}
          fill={saved ? colors.danger : 'transparent'}
        />
      </Animated.View>
    </Pressable>
  );
}
