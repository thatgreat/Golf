import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';
import * as Crypto from 'expo-crypto';
import { AppState, Platform } from 'react-native';

// Hai giá trị này công khai theo thiết kế; dữ liệu được bảo vệ bằng supabase/schema.sql.
// Tuyệt đối không đặt secret key hoặc service_role key ở đây.
const url = process.env.EXPO_PUBLIC_SUPABASE_URL ?? '';
const key = process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? '';

// Thiếu crypto thì thư viện đăng nhập lùi về Math.random, không an toàn
if (Platform.OS !== 'web') {
  const g = globalThis as unknown as { crypto?: Record<string, unknown> };
  g.crypto ??= {};
  g.crypto.getRandomValues ??= Crypto.getRandomValues;
  g.crypto.subtle ??= { digest: (alg: Crypto.CryptoDigestAlgorithm, data: BufferSource) => Crypto.digest(alg, data) };
}

/** null khi chưa cấu hình: app chạy như cũ, không có đăng nhập */
export const supabase =
  url && key
    ? createClient(url, key, {
        auth: { storage: AsyncStorage, flowType: 'pkce', persistSession: true, autoRefreshToken: true, detectSessionInUrl: Platform.OS === 'web' },
      })
    : null;

if (supabase && Platform.OS !== 'web') {
  AppState.addEventListener('change', (s) => (s === 'active' ? supabase.auth.startAutoRefresh() : supabase.auth.stopAutoRefresh()));
}
