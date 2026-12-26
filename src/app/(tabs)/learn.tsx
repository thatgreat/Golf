import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ProgressBar } from '../../components/ProgressBar';
import { lessons, niceTitle } from '../../content';
import { useProgress } from '../../lib/progress';
import { colors, radius } from '../../lib/theme';

const PHASES = [
  { label: 'Nền tảng', from: 1, to: 4 },
  { label: 'Kỹ thuật theo nhóm gậy', from: 5, to: 9 },
  { label: 'Short game và thực chiến', from: 10, to: 12 },
];

export default function Learn() {
  const insets = useSafeAreaInsets();
  const { totalProgress, lessonProgress, last, quiz } = useProgress();
  const next = last ?? { lesson: 1, page: 0 };
  const nextLesson = lessons.find((l) => l.id === next.lesson) ?? lessons[0];

  return (
    <ScrollView contentContainerStyle={{ paddingBottom: 32 }}>
      <View style={[st.hero, { paddingTop: insets.top + 20 }]}>
        <Text style={st.kicker}>LOUIS GOLF ACADEMY</Text>
        <Text style={st.heroTitle}>Golf cho người mới</Text>
        <Text style={st.heroSub}>Từ hiểu nguyên lý đến tự thực hiện cú đánh. 12 buổi, mỗi buổi 4 bài đọc, video thị phạm, bài thực hành và kiểm tra.</Text>
        <View style={st.heroProgress}>
          <Text style={st.heroPct}>{Math.round(totalProgress * 100)}% hoàn thành</Text>
          <ProgressBar value={totalProgress} track="rgba(255,255,255,0.25)" fill={colors.gold} height={8} />
        </View>
        <Pressable
          style={({ pressed }) => [st.cta, pressed && { opacity: 0.85 }]}
          onPress={() => router.push({ pathname: '/lesson/[id]', params: { id: String(nextLesson.id), page: String(next.page) } })}
        >
          <Ionicons name="play" size={18} color={colors.green} />
          <Text style={st.ctaText}>
            {last ? 'Học tiếp' : 'Bắt đầu'}: Buổi {nextLesson.id} · {niceTitle(nextLesson.title)}
          </Text>
        </Pressable>
      </View>

      {PHASES.map((ph) => (
        <View key={ph.label} style={{ paddingHorizontal: 16 }}>
          <Text style={st.phase}>{ph.label.toUpperCase()}</Text>
          {lessons
            .filter((l) => l.id >= ph.from && l.id <= ph.to)
            .map((l) => {
              const p = lessonProgress(l.id);
              return (
                <Pressable
                  key={l.id}
                  style={({ pressed }) => [st.card, pressed && { opacity: 0.8 }]}
                  onPress={() => router.push({ pathname: '/lesson/[id]', params: { id: String(l.id) } })}
                >
                  <View style={[st.num, p === 1 && { backgroundColor: colors.greenMid }]}>
                    {p === 1 ? <Ionicons name="checkmark" size={20} color="#fff" /> : <Text style={st.numText}>{String(l.id).padStart(2, '0')}</Text>}
                  </View>
                  <View style={{ flex: 1, gap: 6 }}>
                    <Text style={st.cardTitle}>{niceTitle(l.title)}</Text>
                    {!!quiz[l.id] && <Text style={st.quizTag}>Kiểm tra {quiz[l.id].best}/{quiz[l.id].total}</Text>}
                    <Text style={st.cardSub} numberOfLines={1}>
                      {l.pages.slice(0, 4).map((pg) => pg.title).join(' · ')}
                    </Text>
                    <ProgressBar value={p} height={4} />
                  </View>
                  <Ionicons name="chevron-forward" size={18} color={colors.muted} />
                </Pressable>
              );
            })}
        </View>
      ))}
      <View style={{ paddingHorizontal: 16 }}>
        <Text style={st.phase}>TÀI LIỆU</Text>
        <Pressable style={({ pressed }) => [st.card, pressed && { opacity: 0.8 }]} onPress={() => router.push('/reference')}>
          <View style={st.num}>
            <Ionicons name="book" size={20} color={colors.green} />
          </View>
          <View style={{ flex: 1, gap: 6 }}>
            <Text style={st.cardTitle}>Tra cứu</Text>
            <Text style={st.cardSub}>Bảng setup, nhật ký, từ điển Anh–Việt</Text>
          </View>
          <Ionicons name="chevron-forward" size={18} color={colors.muted} />
        </Pressable>
      </View>
      <Text style={st.footer}>Tài liệu đào tạo nội bộ · Không phải giáo trình cấp chứng chỉ PGA.</Text>
    </ScrollView>
  );
}

const st = StyleSheet.create({
  hero: { backgroundColor: colors.green, paddingHorizontal: 20, paddingBottom: 24, borderBottomLeftRadius: 24, borderBottomRightRadius: 24 },
  kicker: { color: colors.gold, fontSize: 12, fontWeight: '800', letterSpacing: 1.5 },
  heroTitle: { color: '#fff', fontSize: 30, fontWeight: '800', marginTop: 6 },
  heroSub: { color: 'rgba(255,255,255,0.85)', fontSize: 15, lineHeight: 22, marginTop: 8 },
  heroProgress: { marginTop: 18, gap: 8 },
  heroPct: { color: '#fff', fontWeight: '700' },
  cta: { marginTop: 18, backgroundColor: '#fff', borderRadius: 999, paddingVertical: 12, paddingHorizontal: 16, flexDirection: 'row', alignItems: 'center', gap: 8 },
  ctaText: { color: colors.green, fontWeight: '700', fontSize: 15, flexShrink: 1 },
  phase: { fontSize: 12, fontWeight: '800', letterSpacing: 1.2, color: colors.muted, marginTop: 22, marginBottom: 8 },
  card: { flexDirection: 'row', alignItems: 'center', gap: 14, backgroundColor: colors.card, borderRadius: radius, padding: 14, marginBottom: 10, borderWidth: 1, borderColor: colors.line },
  num: { width: 44, height: 44, borderRadius: 22, backgroundColor: colors.greenSoft, alignItems: 'center', justifyContent: 'center' },
  numText: { color: colors.green, fontWeight: '800', fontSize: 16 },
  cardTitle: { fontSize: 16, fontWeight: '700', color: colors.ink },
  quizTag: { fontSize: 12, fontWeight: '700', color: colors.greenMid },
  cardSub: { fontSize: 13, color: colors.muted },
  footer: { textAlign: 'center', color: colors.muted, fontSize: 12, marginTop: 20, paddingHorizontal: 24 },
});
