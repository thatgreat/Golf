import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ActivityIndicator, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useAlertTaps } from '../lib/alerts';
import { AuthProvider, authEnabled, useAuth } from '../lib/auth';
import { LiveProvider } from '../lib/live';
import { ProgressProvider } from '../lib/progress';
import { colors } from '../lib/theme';

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <AuthProvider>
        <StatusBar style="light" />
        <App />
      </AuthProvider>
    </SafeAreaProvider>
  );
}

function App() {
  const { status, user } = useAuth();
  if (status === 'loading')
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.green }}>
        <ActivityIndicator color="#fff" size="large" />
      </View>
    );
  return (
    <ProgressProvider key={user?.id ?? 'none'} userId={user?.id ?? null}>
      <LiveProvider>
        <Screens signedIn={!!user} />
      </LiveProvider>
    </ProgressProvider>
  );
}

function Screens({ signedIn }: { signedIn: boolean }) {
  useAlertTaps();
  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: colors.green },
        headerTintColor: '#fff',
        headerTitleStyle: { fontWeight: '700' },
        contentStyle: { backgroundColor: colors.sand },
        headerBackTitle: 'Quay lại',
      }}
    >
      {/* Chưa cấu hình Supabase thì mở tự do, xem HUONG_DAN.md */}
      <Stack.Protected guard={signedIn || !authEnabled}>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="lesson/[id]" options={{ title: '' }} />
        <Stack.Screen name="tournaments" options={{ title: 'Lịch giải golf' }} />
        <Stack.Screen name="alerts" options={{ title: 'Thông báo' }} />
        <Stack.Screen name="reference" options={{ title: 'Tra cứu' }} />
        <Stack.Screen name="ref/[key]" options={{ title: 'Tra cứu' }} />
      </Stack.Protected>
      <Stack.Protected guard={signedIn}>
        <Stack.Screen name="account" options={{ title: 'Tài khoản' }} />
      </Stack.Protected>
      <Stack.Protected guard={authEnabled && !signedIn}>
        <Stack.Screen name="sign-in" options={{ headerShown: false, title: 'Đăng nhập' }} />
      </Stack.Protected>
    </Stack>
  );
}
