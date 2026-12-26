import Ionicons from '@expo/vector-icons/Ionicons';
import * as AppleAuthentication from 'expo-apple-authentication';
import { useEffect, useState } from 'react';
import { ActivityIndicator, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Field } from '../components/Field';
import { appleAvailable, signIn, signInWithApple, signInWithGoogle, signUp } from '../lib/auth';
import { authMessage, passwordError, usernameError } from '../lib/authRules';
import { colors, radius } from '../lib/theme';

export default function SignIn() {
  const insets = useSafeAreaInsets();
  const [creating, setCreating] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [repeat, setRepeat] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [apple, setApple] = useState(false);

  useEffect(() => {
    appleAvailable().then(setApple).catch(() => {});
  }, []);

  // Đăng nhập xong thì AuthProvider tự chuyển vào app
  const run = async (job: () => Promise<unknown>) => {
    if (busy) return;
    setBusy(true);
    setError(null);
    try {
      await job();
    } catch (e) {
      setError(authMessage(e));
    } finally {
      setBusy(false);
    }
  };

  const submit = () => {
    const problem = creating ? usernameError(username) ?? passwordError(password, repeat) : !username.trim() || !password ? 'Hãy nhập tên tài khoản và mật khẩu.' : null;
    if (problem) return setError(problem);
    run(() => (creating ? signUp(username, password) : signIn(username, password)));
  };

  const switchMode = () => {
    setCreating(!creating);
    setRepeat('');
    setError(null);
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: colors.green }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={[st.page, { paddingTop: insets.top + 32, paddingBottom: insets.bottom + 24 }]}>
        <Text style={st.brand}>LOUIS GOLF ACADEMY</Text>
        <Text style={st.heading}>{creating ? 'Tạo tài khoản' : 'Đăng nhập'}</Text>

        <View style={st.card}>
          <Field label="Tên tài khoản" value={username} onChangeText={setUsername} placeholder="Ví dụ: minh.golf" autoComplete="username" textContentType="username" />
          <Field
            label="Mật khẩu"
            secret
            value={password}
            onChangeText={setPassword}
            autoComplete={creating ? 'new-password' : 'current-password'}
            textContentType={creating ? 'newPassword' : 'password'}
            onSubmitEditing={creating ? undefined : submit}
          />
          {creating && (
            <>
              <Field label="Nhập lại mật khẩu" secret value={repeat} onChangeText={setRepeat} autoComplete="new-password" textContentType="newPassword" onSubmitEditing={submit} />
              <Text style={st.hint}>Hãy ghi nhớ mật khẩu. Tài khoản này không gắn với email nên bạn không thể tự lấy lại mật khẩu khi quên.</Text>
            </>
          )}
          {!!error && (
            <Text style={st.error} accessibilityRole="alert">
              {error}
            </Text>
          )}
          <Pressable onPress={submit} disabled={busy} style={({ pressed }) => [st.main, (pressed || busy) && { opacity: 0.8 }]} accessibilityRole="button">
            {busy ? <ActivityIndicator color="#fff" /> : <Text style={st.mainText}>{creating ? 'Tạo tài khoản' : 'Đăng nhập'}</Text>}
          </Pressable>
          {!creating && <Text style={st.hint}>Quên mật khẩu? Liên hệ học viện để được đặt lại.</Text>}

          <View style={st.orRow}>
            <View style={st.line} />
            <Text style={st.hint}>hoặc</Text>
            <View style={st.line} />
          </View>
          <Pressable onPress={() => run(signInWithGoogle)} disabled={busy} style={({ pressed }) => [st.google, pressed && { opacity: 0.8 }]} accessibilityRole="button">
            <Ionicons name="logo-google" size={18} color={colors.ink} />
            <Text style={st.googleText}>Tiếp tục với Google</Text>
          </Pressable>
          {apple && (
            <AppleAuthentication.AppleAuthenticationButton
              buttonType={AppleAuthentication.AppleAuthenticationButtonType.CONTINUE}
              buttonStyle={AppleAuthentication.AppleAuthenticationButtonStyle.BLACK}
              cornerRadius={24}
              style={{ height: 48 }}
              onPress={() => run(signInWithApple)}
            />
          )}
        </View>

        <Pressable onPress={switchMode} disabled={busy} style={st.switch} accessibilityRole="button">
          <Text style={st.switchText}>{creating ? 'Đã có tài khoản? Đăng nhập' : 'Chưa có tài khoản? Tạo tài khoản'}</Text>
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const st = StyleSheet.create({
  page: { flexGrow: 1, paddingHorizontal: 20, width: '100%', maxWidth: 480, alignSelf: 'center' },
  brand: { color: colors.gold, fontSize: 12, fontWeight: '800', letterSpacing: 1.5 },
  heading: { color: '#fff', fontSize: 30, fontWeight: '800', marginTop: 4, marginBottom: 20 },
  card: { backgroundColor: colors.card, borderRadius: radius, padding: 18, gap: 14 },
  hint: { fontSize: 13, lineHeight: 19, color: colors.muted },
  error: { fontSize: 14, lineHeight: 20, color: '#A33' },
  main: { height: 48, borderRadius: 24, backgroundColor: colors.green, alignItems: 'center', justifyContent: 'center' },
  mainText: { color: '#fff', fontSize: 16, fontWeight: '700' },
  orRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  line: { flex: 1, height: 1, backgroundColor: colors.line },
  google: { height: 48, borderRadius: 24, borderWidth: 1, borderColor: colors.line, flexDirection: 'row', gap: 10, alignItems: 'center', justifyContent: 'center' },
  googleText: { fontSize: 16, fontWeight: '600', color: colors.ink },
  switch: { alignSelf: 'center', padding: 16 },
  switchText: { color: '#fff', fontSize: 15, fontWeight: '700' },
});
