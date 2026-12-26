import Ionicons from '@expo/vector-icons/Ionicons';
import { Tabs } from 'expo-router/js-tabs';
import type { ComponentProps } from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '../../lib/theme';

type IconName = ComponentProps<typeof Ionicons>['name'];
const icon =
  (name: IconName) => {
    function TabIcon({ color, size }: { color: unknown; size: number }) {
      return <Ionicons name={name} color={color as string} size={size} />;
    }
    return TabIcon;
  };

export default function TabsLayout() {
  const insets = useSafeAreaInsets();
  return (
    <Tabs
      screenOptions={{
        headerStyle: { backgroundColor: colors.green },
        headerTintColor: '#fff',
        headerTitleStyle: { fontWeight: '700' },
        tabBarActiveTintColor: colors.green,
        tabBarInactiveTintColor: colors.muted,
        tabBarStyle: { height: 58 + insets.bottom },
        sceneStyle: { backgroundColor: colors.sand },
      }}
    >
      <Tabs.Screen name="index" options={{ title: 'Trang chủ', headerShown: false, tabBarIcon: icon('newspaper') }} />
      <Tabs.Screen name="learn" options={{ title: 'Học tập', headerShown: false, tabBarIcon: icon('golf') }} />
      <Tabs.Screen name="videos" options={{ title: 'Video', headerTitle: 'Thư viện video', tabBarIcon: icon('play-circle') }} />
      <Tabs.Screen name="practice" options={{ title: 'Luyện tập', headerTitle: 'Luyện tập và KPI', tabBarIcon: icon('barbell') }} />
      <Tabs.Screen name="progress" options={{ title: 'Tiến độ', tabBarIcon: icon('stats-chart') }} />
    </Tabs>
  );
}
