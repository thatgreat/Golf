import Ionicons from '@expo/vector-icons/Ionicons';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View, type TextInputProps } from 'react-native';
import { colors } from '../lib/theme';

/** Ô nhập có nhãn; `secret` là ô mật khẩu có nút hiện chữ */
export function Field({ label, secret = false, ...input }: { label: string; secret?: boolean } & TextInputProps) {
  const [shown, setShown] = useState(false);
  return (
    <View style={{ gap: 6 }}>
      <Text style={st.label}>{label}</Text>
      <View style={st.box}>
        <TextInput style={st.input} placeholderTextColor={colors.muted} autoCapitalize="none" autoCorrect={false} accessibilityLabel={label} secureTextEntry={secret && !shown} {...input} />
        {secret && (
          <Pressable onPress={() => setShown(!shown)} hitSlop={8} style={{ padding: 10 }} accessibilityRole="button" accessibilityLabel={shown ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}>
            <Ionicons name={shown ? 'eye-off-outline' : 'eye-outline'} size={20} color={colors.muted} />
          </Pressable>
        )}
      </View>
    </View>
  );
}

const st = StyleSheet.create({
  label: { fontSize: 14, fontWeight: '600', color: colors.ink },
  box: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: colors.line, borderRadius: 10, backgroundColor: '#fff' },
  input: { flex: 1, minWidth: 0, paddingHorizontal: 12, paddingVertical: 12, fontSize: 16, color: colors.ink },
});
