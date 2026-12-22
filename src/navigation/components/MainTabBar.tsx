import type { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import {
  ClipboardList,
  House,
  Plus,
  Search,
  UserRound,
  type LucideIcon,
} from 'lucide-react-native';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';

import { AppText } from '@/components';
import { colors, radius, shadows, spacing } from '@/theme';

import type { MainTabParamList } from '../types';

const TAB_ICONS: Record<keyof MainTabParamList, LucideIcon> = {
  Home: House,
  Search,
  PostJob: Plus,
  Sites: ClipboardList,
  Profile: UserRound,
};

const TAB_LABEL_KEYS = {
  Home: 'tabs.home',
  Search: 'tabs.search',
  PostJob: 'tabs.postJob',
  Sites: 'tabs.sites',
  Profile: 'tabs.profile',
} as const satisfies Record<keyof MainTabParamList, string>;

/** Bottom tabs with the raised gold "Post Job" button in the middle. */
export function MainTabBar({ state, descriptors, navigation }: BottomTabBarProps) {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.bar, { paddingBottom: Math.max(insets.bottom, spacing.sm) }]}>
      {state.routes.map((route, index) => {
        const name = route.name as keyof MainTabParamList;
        const focused = state.index === index;
        const Icon = TAB_ICONS[name];
        const options = descriptors[route.key]?.options;
        // A screen's title and icon, when set, name the tab for this role, e.g. "Dashboard".
        const label = options?.title ?? t(TAB_LABEL_KEYS[name]);
        const iconColor = focused ? colors.primary : colors.textMuted;
        const icon = options?.tabBarIcon?.({ focused, color: iconColor, size: 22 }) ?? (
          <Icon size={22} color={iconColor} />
        );
        const isCenter = name === 'PostJob';

        const onPress = () => {
          const event = navigation.emit({
            type: 'tabPress',
            target: route.key,
            canPreventDefault: true,
          });
          if (!focused && !event.defaultPrevented) {
            navigation.navigate(route.name, route.params);
          }
        };

        return (
          <Pressable
            key={route.key}
            onPress={onPress}
            accessibilityRole="tab"
            accessibilityState={{ selected: focused }}
            accessibilityLabel={label}
            style={styles.tab}
          >
            {isCenter ? (
              <View style={styles.centerButton}>
                <Icon size={26} color={colors.textPrimary} strokeWidth={2.5} />
              </View>
            ) : (
              <View style={[styles.iconWrap, focused && styles.iconWrapActive]}>
                {icon}
              </View>
            )}
            <AppText
              variant="tiny"
              color={focused ? 'primary' : 'textMuted'}
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.75}
            >
              {label}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    paddingTop: spacing.sm,
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    gap: spacing.xxs,
  },
  iconWrap: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xxs,
    borderRadius: radius.pill,
  },
  iconWrapActive: {
    backgroundColor: colors.primarySoft,
  },
  centerButton: {
    width: 52,
    height: 52,
    marginTop: -spacing.xxl,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.accent,
    borderWidth: 3,
    borderColor: colors.surface,
    ...shadows.raised,
  },
});
