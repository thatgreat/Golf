import { router } from 'expo-router';
import { Alert, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { ProgressBar } from '../../components/ProgressBar';
import { lessons, niceTitle, pageKey, pageLabel, videos } from '../../content';
import { PASS_SCORE } from '../../content/quizzes';
import { useProgress } from '../../lib/progress';
import { colors, radius } from '../../lib/theme';

export default function ProgressScreen() {
  const { done, notes, totalProgress, reset, quiz, kpi, watched } = useProgress();
  const quizPassed = lessons.filter((l) => (quiz[l.id]?.best ?? 0) >= PASS_SCORE).length;
  const kpiPassed = lessons.filter((l) => kpi[l.id]?.status === 'passed').length;
  const seen = videos.filter((v) => watched[v.url]).length;
  const completedLessons = lessons.filter((l) => l.pages.every((_, i) => done[pageKey(l.id, i)])).length;

  const confirmReset = () => {
    if (Platform.OS === 'web') {
      if (globalThis.confirm?.('Xóa toàn bộ tiến độ và ghi chú?')) reset();
      return;
    }
    Alert.alert('Xóa tiến độ', 'Xóa toàn bộ tiến độ và ghi chú?', [
      { text: 'Hủy', style: 'cancel' },
      { text: 'Xóa', style: 'destructive', onPress: reset },
    ]);
  };

  return (
    <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 32 }}>
      <View style={st.summary}>
        <Text style={st.big}>{Math.round(totalProgress * 100)}%</Text>
        <Text style={st.sumText}>{completedLessons}/12 buổi đã hoàn thành</Text>
        <ProgressBar value={totalProgress} height={8} />
        <View style={st.stats}>
          <Stat n={`${quizPassed}/12`} label="Kiểm tra đạt" />
          <Stat n={`${kpiPassed}/12`} label="KPI đạt" />
          <Stat n={`${seen}/${videos.length}`} label="Video đã xem" />
        </View>
      </View>

      {lessons.map((l) => {
        const n = notes[l.id];
        return (
          <Pressable key={l.id} style={st.card} onPress={() => router.push({ pathname: '/lesson/[id]', params: { id: String(l.id) } })}>
            <Text style={st.title}>
              Buổi {l.id} · {niceTitle(l.title)}
            </Text>
            <View style={st.chips}>
              {quiz[l.id] && (
                <View style={[st.chip, quiz[l.id].best >= PASS_SCORE && st.chipDone]}>
                  <Text style={[st.chipText, quiz[l.id].best >= PASS_SCORE && { color: '#fff' }]}>
                    Kiểm tra {quiz[l.id].best}/{quiz[l.id].total}
                  </Text>
                </View>
              )}
              {kpi[l.id]?.status === 'passed' && (
                <View style={[st.chip, { backgroundColor: colors.gold }]}>
                  <Text style={[st.chipText, { color: '#fff' }]}>KPI đạt</Text>
                </View>
              )}
              {l.pages.map((pg, i) => {
                const ok = done[pageKey(l.id, i)];
                return (
                  <View key={i} style={[st.chip, ok && st.chipDone]}>
                    <Text style={[st.chipText, ok && { color: '#fff' }]}>{pageLabel(pg.kicker)}</Text>
                  </View>
                );
              })}
            </View>
            {!!(n?.result || n?.review) && (
              <Text style={st.note}>
                {n.result ? `Kết quả: ${n.result}` : ''}
                {n.result && n.review ? '\n' : ''}
                {n.review ? `Cần ôn: ${n.review}` : ''}
              </Text>
            )}
          </Pressable>
        );
      })}

      <Pressable onPress={confirmReset} style={st.reset}>
        <Text style={{ color: '#A33', fontWeight: '600' }}>Xóa tiến độ và ghi chú</Text>
      </Pressable>
    </ScrollView>
  );
}

function Stat({ n, label }: { n: string; label: string }) {
  return (
    <View style={{ flex: 1 }}>
      <Text style={{ fontSize: 18, fontWeight: '800', color: colors.green }}>{n}</Text>
      <Text style={{ fontSize: 12, color: colors.muted }}>{label}</Text>
    </View>
  );
}

const st = StyleSheet.create({
  stats: { flexDirection: 'row', marginTop: 8, gap: 8 },
  summary: { backgroundColor: colors.card, borderRadius: radius, padding: 18, gap: 8, marginBottom: 14, borderWidth: 1, borderColor: colors.line },
  big: { fontSize: 36, fontWeight: '800', color: colors.green },
  sumText: { color: colors.muted, fontSize: 15 },
  card: { backgroundColor: colors.card, borderRadius: radius, padding: 14, marginBottom: 10, borderWidth: 1, borderColor: colors.line, gap: 10 },
  title: { fontSize: 15, fontWeight: '700', color: colors.ink },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  chip: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999, backgroundColor: colors.greenSoft },
  chipDone: { backgroundColor: colors.greenMid },
  chipText: { fontSize: 12, fontWeight: '600', color: colors.green },
  note: { fontSize: 13, color: colors.muted, lineHeight: 19 },
  reset: { alignSelf: 'center', padding: 14, marginTop: 10 },
});
