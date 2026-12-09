import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { C } from '../theme';
import { Icon, IconName } from '../ui';

export type Tab = 'home' | 'schedule' | 'history' | 'profile';

const ITEMS: { key: Tab; label: string; icon: IconName; activeIcon: IconName }[] = [
  { key: 'home', label: 'Today', icon: 'home-outline', activeIcon: 'home' },
  { key: 'schedule', label: 'Schedule', icon: 'calendar-outline', activeIcon: 'calendar' },
  { key: 'history', label: 'History', icon: 'time-outline', activeIcon: 'time' },
  { key: 'profile', label: 'Profile', icon: 'person-outline', activeIcon: 'person' },
];

export function TabBar({ tab, onChange }: { tab: Tab; onChange: (tab: Tab) => void }) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.bar, { paddingBottom: Math.max(insets.bottom, 8) }]}>
      {ITEMS.map((item) => {
        const active = item.key === tab;
        return (
          <Pressable key={item.key} onPress={() => onChange(item.key)} style={styles.item}>
            <View style={[styles.iconWrap, active && { backgroundColor: C.mint }]}>
              <Icon
                name={active ? item.activeIcon : item.icon}
                size={21}
                color={active ? C.primaryDark : C.inkFaint}
              />
            </View>
            <Text
              style={[
                styles.label,
                { color: active ? C.primaryDark : C.inkFaint, fontWeight: active ? '800' : '600' },
              ]}
            >
              {item.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    backgroundColor: C.surface,
    borderTopWidth: 1,
    borderTopColor: C.line,
    paddingTop: 7,
    paddingHorizontal: 8,
  },
  item: {
    flex: 1,
    alignItems: 'center',
    gap: 3,
  },
  iconWrap: {
    width: 46,
    height: 30,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    fontSize: 10.5,
    letterSpacing: 0.1,
  },
});
