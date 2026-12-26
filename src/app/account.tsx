import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Field } from '../components/Field';
import { changePassword, deleteAccount, signOut, useAuth } from '../lib/auth';
import { authMessage, passwordError } from '../lib/authRules';
import { confirmDestructive } from '../lib/confirm';
import { colors, radius } from '../lib/theme';

const METHOD = { password: 'Tên tài khoản và mật khẩu', google: 'Google', apple: 'Apple' };

export default function Account() {
  const { user } = useAuth();
  const [password, setPassword] = useState('');
  const [repeat, setRepeat] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  if (!user) return null;

  const run = async (job: () => Promise<void>, done?: string) => {
    setBusy(true);
    setMessage(null);
    try {
      await job();
      if (done) setMessage({ ok: true, text: done });
    } catch (e) {
      setMessage({ ok: false, text: authMessage(e) });
    } finally {
      setBusy(false);
    }
  };

  const savePassword = () => {
    const problem = passwordError(password, repeat);
    if (problem) return setMessage({ ok: false, text: problem });
    run(async () => {
      await changePassword(password);
      setPassword('');
      setRepeat('');
    }, 'Đã đổi mật khẩu.');
  };

  return (
    <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ padding: 16, paddingBottom: 32, gap: 12 }}>
      <View style={st.card}>
        <Text style={st.name}>{user.name}</Text>
        <Text style={st.sub}>Đăng nhập bằng: {METHOD[user.method]}</Text>
        <Text style={st.sub}>Tiến độ học được lưu vào tài khoản khi có mạng.</Text>
      </View>

      {!!message && (
        <Text style={[st.message, { color: message.ok ? colors.greenMid : '#A33' }]} accessibilityRole="alert">
          {message.text}
        </Text>
      )}

      {user.method === 'password' && (
        <View style={st.card}>
          <Text style={st.title}>Đổi mật khẩu</Text>
          <Field label="Mật khẩu mới" secret value={password} onChangeText={setPassword} autoComplete="new-password" textContentType="newPassword" />
          <Field label="Nhập lại mật khẩu mới" secret value={repeat} onChangeText={setRepeat} autoComplete="new-password" textContentType="newPassword" />
          <Pressable onPress={savePassword} disabled={busy} style={[st.button, busy && { opacity: 0.7 }]} accessibilityRole="button">
            <Text style={st.buttonText}>Lưu mật khẩu mới</Text>
          </Pressable>
        </View>
      )}

      <Pressable onPress={() => run(signOut)} disabled={busy} style={[st.button, st.outline]} accessibilityRole="button">
        <Text style={[st.buttonText, { color: colors.green }]}>Đăng xuất</Text>
      </Pressable>
      <Pressable
        disabled={busy}
        onPress={() => confirmDestructive('Xóa tài khoản', 'Xóa vĩnh viễn tài khoản và toàn bộ tiến độ học? Không thể khôi phục.', 'Xóa', () => run(deleteAccount))}
        style={{ alignSelf: 'center', padding: 14 }}
        accessibilityRole="button"
      >
        <Text style={{ color: '#A33', fontWeight: '600' }}>Xóa tài khoản</Text>
      </Pressable>
    </ScrollView>
  );
}

const st = StyleSheet.create({
  card: { backgroundColor: colors.card, borderRadius: radius, padding: 16, borderWidth: 1, borderColor: colors.line, gap: 10 },
  name: { fontSize: 20, fontWeight: '800', color: colors.green },
  title: { fontSize: 16, fontWeight: '700', color: colors.ink },
  sub: { fontSize: 14, lineHeight: 20, color: colors.muted },
  message: { fontSize: 14, lineHeight: 20, fontWeight: '600' },
  button: { height: 48, borderRadius: 24, backgroundColor: colors.green, alignItems: 'center', justifyContent: 'center' },
  outline: { backgroundColor: 'transparent', borderWidth: 1, borderColor: colors.green },
  buttonText: { color: '#fff', fontSize: 15, fontWeight: '700' },
});
