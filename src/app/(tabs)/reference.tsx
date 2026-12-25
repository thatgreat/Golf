import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { referencePages } from '../../content';
import { colors, radius } from '../../lib/theme';

export default function Reference() {
  return (
    <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 32 }}>
      <Text style={st.lead}>Hướng dẫn sử dụng giáo trình, bảng tra setup, đánh giá cuối khóa, nhật ký luyện tập và từ điển thuật ngữ Anh–Việt.</Text>
      {referencePages.map(({ key, page }) => (
        <Pressable key={key} style={({ pressed }) => [st.card, pressed && { opacity: 0.8 }]} onPress={() => router.push({ pathname: '/ref/[key]', params: { key } })}>
          <View style={{ flex: 1 }}>
            <Text style={st.kicker}>{page.kicker}</Text>
            <Text style={st.title}>{page.title}</Text>
          </View>
          <Ionicons name="chevron-forward" size={18} color={colors.muted} />
        </Pressable>
      ))}
    </ScrollView>
  );
}

const st = StyleSheet.create({
  lead: { color: colors.muted, fontSize: 15, lineHeight: 22, marginBottom: 14 },
  card: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.card, borderRadius: radius, padding: 16, marginBottom: 10, borderWidth: 1, borderColor: colors.line },
  kicker: { fontSize: 11, fontWeight: '800', letterSpacing: 1, color: colors.greenMid },
  title: { fontSize: 16, fontWeight: '700', color: colors.ink, marginTop: 4 },
});
