import AsyncStorage from '@react-native-async-storage/async-storage';
import { isAuthRetryableFetchError, type User } from '@supabase/supabase-js';
import * as AppleAuthentication from 'expo-apple-authentication';
import * as Crypto from 'expo-crypto';
import * as WebBrowser from 'expo-web-browser';
import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { Platform } from 'react-native';
import { cleanUsername, usernameToEmail } from './authRules';
import { supabase } from './supabase';

export type AuthUser = { id: string; name: string; method: 'password' | 'google' | 'apple' };
type Ctx = { status: 'loading' | 'in' | 'out'; user: AuthUser | null };

const USER_KEY = 'golf-louis/auth-user/v1';
const NATIVE_REDIRECT = 'golflouis://';
export const authEnabled = !!supabase;
const AuthContext = createContext<Ctx | null>(null);

function toUser(u: User): AuthUser {
  const provider = u.app_metadata.provider;
  const method = provider === 'google' || provider === 'apple' ? provider : 'password';
  const { username, full_name, name } = u.user_metadata as Record<string, string | undefined>;
  return { id: u.id, method, name: username || full_name || name || u.email || 'Học viên' };
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<Ctx>({ status: supabase ? 'loading' : 'out', user: null });

  useEffect(() => {
    if (!supabase) return;
    let live = true;
    const apply = (user: AuthUser | null) => {
      if (!live) return;
      setState((s) => (s.user && user && s.user.id === user.id && s.user.name === user.name ? s : { status: user ? 'in' : 'out', user }));
      (user ? AsyncStorage.setItem(USER_KEY, JSON.stringify(user)) : AsyncStorage.removeItem(USER_KEY)).catch(() => {});
    };
    const { data } = supabase.auth.onAuthStateChange((event, session) => {
      // Phiên ban đầu do getSession xử lý bên dưới, để phân biệt mất mạng với hết phiên
      if (event === 'SIGNED_OUT') apply(null);
      else if (event !== 'INITIAL_SESSION' && session) apply(toUser(session.user));
    });
    (async () => {
      const cached = await AsyncStorage.getItem(USER_KEY).catch(() => null);
      // Vào app ngay bằng tài khoản đã lưu, để học viên đọc bài được khi mất mạng
      if (cached) apply(JSON.parse(cached) as AuthUser);
      const { data: d, error } = await supabase.auth.getSession();
      if (d.session) apply(toUser(d.session.user));
      else if (!(cached && error && isAuthRetryableFetchError(error))) apply(null);
    })().catch(() => apply(null));
    return () => {
      live = false;
      data.subscription.unsubscribe();
    };
  }, []);

  const value = useMemo(() => state, [state]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}

const client = () => {
  if (!supabase) throw new Error('Chưa cấu hình Supabase');
  return supabase;
};

export async function signIn(username: string, password: string) {
  const { error } = await client().auth.signInWithPassword({ email: usernameToEmail(username), password });
  if (error) throw error;
}

export async function signUp(username: string, password: string) {
  const { data, error } = await client().auth.signUp({ email: usernameToEmail(username), password, options: { data: { username: cleanUsername(username) } } });
  if (error) throw error;
  if (!data.session) throw new Error('Supabase đang bật Confirm email, xem HUONG_DAN.md');
}

/** Trả về false khi người dùng tự hủy */
export async function signInWithGoogle() {
  const auth = client().auth;
  if (Platform.OS === 'web') {
    const redirectTo = `${window.location.origin}${process.env.EXPO_BASE_URL ?? ''}/`;
    const { error } = await auth.signInWithOAuth({ provider: 'google', options: { redirectTo } });
    if (error) throw error;
    return true;
  }
  const { data, error } = await auth.signInWithOAuth({ provider: 'google', options: { redirectTo: NATIVE_REDIRECT, skipBrowserRedirect: true } });
  if (error) throw error;
  const result = await WebBrowser.openAuthSessionAsync(data.url, NATIVE_REDIRECT);
  if (result.type !== 'success') return false;
  const params = new URL(result.url).searchParams;
  const code = params.get('code');
  if (!code) {
    if (params.get('error') === 'access_denied') return false;
    throw new Error(params.get('error_description') ?? 'Không nhận được mã đăng nhập');
  }
  const exchanged = await auth.exchangeCodeForSession(code);
  if (exchanged.error) throw exchanged.error;
  return true;
}

export const appleAvailable = () => (Platform.OS === 'ios' ? AppleAuthentication.isAvailableAsync() : Promise.resolve(false));

export async function signInWithApple() {
  const auth = client().auth;
  const nonce = Crypto.randomUUID();
  let credential;
  try {
    credential = await AppleAuthentication.signInAsync({
      requestedScopes: [AppleAuthentication.AppleAuthenticationScope.FULL_NAME, AppleAuthentication.AppleAuthenticationScope.EMAIL],
      nonce: await Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, nonce),
    });
  } catch (e) {
    if ((e as { code?: string }).code === 'ERR_REQUEST_CANCELED') return false;
    throw e;
  }
  if (!credential.identityToken) throw new Error('Apple không trả về mã đăng nhập');
  const { error } = await auth.signInWithIdToken({ provider: 'apple', token: credential.identityToken, nonce });
  if (error) throw error;
  // Apple chỉ gửi tên ở lần đăng nhập đầu tiên
  const name = credential.fullName && AppleAuthentication.formatFullName(credential.fullName).trim();
  if (name) await auth.updateUser({ data: { full_name: name } });
  return true;
}

/** Chỉ đăng xuất máy này, dùng được cả khi mất mạng */
export async function signOut() {
  await client().auth.signOut({ scope: 'local' });
}

export async function changePassword(password: string) {
  const { error } = await client().auth.updateUser({ password });
  if (error) throw error;
}

export async function deleteAccount() {
  const { error } = await client().rpc('delete_own_account');
  if (error) throw error;
  await signOut();
}
