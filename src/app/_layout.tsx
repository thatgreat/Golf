import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useAlertTaps } from '../lib/alerts';
import { LiveProvider } from '../lib/live';
import { ProgressProvider } from '../lib/progress';
import { colors } from '../lib/theme';

export default function RootLayout() {
  useAlertTaps();
  return (
    <SafeAreaProvider>
      <ProgressProvider>
        <LiveProvider>
          <StatusBar style="light" />
          <Stack
            screenOptions={{
              headerStyle: { backgroundColor: colors.green },
              headerTintColor: '#fff',
              headerTitleStyle: { fontWeight: '700' },
              contentStyle: { backgroundColor: colors.sand },
              headerBackTitle: 'Quay lại',
            }}
          >
            <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
            <Stack.Screen name="lesson/[id]" options={{ title: '' }} />
            <Stack.Screen name="tournaments" options={{ title: 'Lịch giải golf' }} />
            <Stack.Screen name="alerts" options={{ title: 'Thông báo' }} />
            <Stack.Screen name="reference" options={{ title: 'Tra cứu' }} />
            <Stack.Screen name="ref/[key]" options={{ title: 'Tra cứu' }} />
          </Stack>
        </LiveProvider>
      </ProgressProvider>
    </SafeAreaProvider>
  );
}
