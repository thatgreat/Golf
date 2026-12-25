import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { ProgressBar } from '../../components/ProgressBar';
import { getPractice, lessons, niceTitle } from '../../content';
import { PASS_SCORE } from '../../content/quizzes';
import { useProgress } from '../../lib/progress';
import { colors, radius } from '../../lib/theme';

export default function Practice() {
  const { kpi, drills, quiz } = useProgress();
  const passed = lessons.filter((l) => kpi[l.id]?.status === 'passed').length;

  return (
    <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 32 }}>
      <View style={st.summary}>
        <Text style={st.big}>
          {passed}/{lessons.length}
        </Text>
        <Text style={st.sumText}>KPI đã đạt. Bấm vào từng buổi để tích checklist tự luyện và ghi kết quả kiểm tra KPI.</Text>
        <ProgressBar value={passed / lessons.length} height={8} />
      </View>

      {lessons.map((l) => {
        const p = getPractice(l);
        if (!p) return null;
        const k = kpi[l.id];
        const doneDrills = p.drills.filter((_, i) => drills[`${l.id}-${i}`]).length;
        const q = quiz[l.id];
        return (
          <Pressable
            key={l.id}
            style={({ pressed }) => [st.card, pressed && { opacity: 0.85 }]}
            onPress={() => router.push({ pathname: '/lesson/[id]', params: { id: String(l.id), page: String(p.pageIndex) } })}
          >
            <View style={st.row}>
              <Text style={st.title}>
                Buổi {l.id} · {niceTitle(l.title)}
              </Text>
              <Ionicons
                name={k?.status === 'passed' ? 'trophy' : k?.status === 'trying' ? 'barbell' : 'ellipse-outline'}
                size={20}
                color={k?.status === 'passed' ? colors.gold : k?.status === 'trying' ? '#B9770E' : colors.muted}
              />
            </View>
            <Text style={st.kpi} numberOfLines={3}>
              {p.kpi}
            </Text>
            <View style={st.meta}>
              <Text style={st.metaText}>
                Tự luyện {doneDrills}/{p.drills.length}
              </Text>
              <Text style={st.metaText}>·</Text>
              <Text style={[st.metaText, q && q.best >= PASS_SCORE && { color: colors.greenMid }]}>{q ? `Kiểm tra ${q.best}/${q.total}` : 'Chưa làm kiểm tra'}</Text>
              {!!k?.logs.length && (
                <>
                  <Text style={st.metaText}>·</Text>
                  <Text style={st.metaText}>{k.logs.length} lần ghi KPI</Text>
                </>
              )}
            </View>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const st = StyleSheet.create({
  summary: { backgroundColor: colors.card, borderRadius: radius, padding: 18, gap: 8, marginBottom: 14, borderWidth: 1, borderColor: colors.line },
  big: { fontSize: 36, fontWeight: '800', color: colors.green },
  sumText: { color: colors.muted, fontSize: 14, lineHeight: 20 },
  card: { backgroundColor: colors.card, borderRadius: radius, padding: 14, marginBottom: 10, borderWidth: 1, borderColor: colors.line, gap: 8 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  title: { flex: 1, fontSize: 15, fontWeight: '700', color: colors.ink },
  kpi: { fontSize: 14, color: colors.ink, lineHeight: 20 },
  meta: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  metaText: { fontSize: 12, color: colors.muted, fontWeight: '600' },
});
