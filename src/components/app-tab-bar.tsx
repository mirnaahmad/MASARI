import type { BottomTabBarProps } from 'expo-router/build/react-navigation/bottom-tabs/index';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon, type IconName } from '@/components/icon';
import { AppText } from '@/components/ui/text';
import { colors, radius, spacing } from '@/theme';

const tabMeta: Record<string, { label: string; icon: IconName }> = {
  home: { label: 'الرئيسية', icon: 'home' },
  routes: { label: 'الحافلات', icon: 'bus' },
  tickets: { label: 'التذاكر', icon: 'ticket' },
  account: { label: 'حسابي', icon: 'person' },
};

export function AppTabBar({ state, navigateToTab }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.bar, { paddingBottom: Math.max(insets.bottom, spacing.sm) }]}>
      {state.routes.map((route, index) => {
        const meta = tabMeta[route.name];
        if (!meta) return null;

        const focused = state.index === index;
        const onPress = () => {
          if (!focused) navigateToTab(route.key);
        };

        return (
          <Pressable
            key={route.key}
            onPress={onPress}
            accessibilityRole="tab"
            accessibilityState={{ selected: focused }}
            style={styles.item}>
            <View style={[styles.iconWrap, focused && styles.iconWrapActive]}>
              <Icon
                name={meta.icon}
                size={22}
                color={focused ? colors.textPrimary : colors.textSecondary}
              />
            </View>
            <AppText
              variant="caption"
              color={focused ? colors.textPrimary : colors.textSecondary}
              style={styles.label}>
              {meta.label}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row-reverse',
    alignItems: 'flex-start',
    justifyContent: 'space-around',
    paddingTop: spacing.sm,
    backgroundColor: colors.bgSurface,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.borderSubtle,
  },
  item: {
    flex: 1,
    alignItems: 'center',
    gap: 2,
  },
  iconWrap: {
    width: 38,
    height: 30,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconWrapActive: {
    backgroundColor: colors.bgAccent,
  },
  label: {
    fontSize: 11,
    lineHeight: 16,
    textAlign: 'center',
  },
});
