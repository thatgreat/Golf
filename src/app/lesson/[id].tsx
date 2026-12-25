import Ionicons from '@expo/vector-icons/Ionicons';
import { Stack, router, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View, type ScrollViewInstance } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { PageView } from '../../components/PageView';
import { PracticeCard } from '../../components/PracticeCard';
import { Quiz } from '../../components/Quiz';
import { getLesson, lessons, niceTitle, pageKey, pageLabel } from '../../content';
import { useProgress } from '../../lib/progress';
import { colors, radius } from '../../lib/theme';

export default function LessonScreen() {
  const params = useLocalSearchParams<{ id: string; page?: string }>();
  const id = Number(params.id);
  const lesson = getLesson(id);
  const insets = useSafeAreaInsets();
  const { done, toggleDone, setLast, notes, setNotes, quiz } = useProgress();
  const [page, setPage] = useState(() => Math.min(Number(params.page ?? 0) || 0, lesson?.pages.length ?? 0));
  const scrollRef = useRef<ScrollViewInstance>(null);

  useEffect(() => {
    if (lesson) setLast(lesson.id, page);
    scrollRef.current?.scrollTo({ y: 0, animated: false });
  }, [lesson, page, setLast]);

  if (!lesson) return <Text style={{ padding: 20 }}>Không tìm thấy buổi học.</Text>;

  const isQuiz = page === lesson.pages.length;
  const current = lesson.pages[Math.min(page, lesson.pages.length - 1)];
  const isPlan = !isQuiz && current.kicker.includes('KẾ HOẠCH');
  const isDone = isQuiz ? !!quiz[id] : !!done[pageKey(id, page)];
  const isLastPage = isQuiz;
  const nextLesson = lessons.find((l) => l.id === id + 1);

  const goNext = () => {
    if (!isQuiz) toggleDone(id, page, true);
    if (!isLastPage) setPage(page + 1);
    else if (nextLesson) router.replace({ pathname: '/lesson/[id]', params: { id: String(nextLesson.id) } });
    else router.back();
  };

  return (
    <View style={{ flex: 1 }}>
      <Stack.Screen options={{ title: `Buổi ${id}` }} />
      <View style={st.header}>
        <Text style={st.lessonTitle}>{niceTitle(lesson.title)}</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={st.tabs}>
          {lesson.pages.map((pg, i) => {
            const active = i === page;
            const ok = done[pageKey(id, i)];
            return (
              <Pressable key={i} onPress={() => setPage(i)} style={[st.tab, active && st.tabActive]}>
                {ok && <Ionicons name="checkmark-circle" size={14} color={active ? colors.green : colors.gold} />}
                <Text style={[st.tabText, active && st.tabTextActive]}>{pageLabel(pg.kicker)}</Text>
              </Pressable>
            );
          })}
          <Pressable onPress={() => setPage(lesson.pages.length)} style={[st.tab, isQuiz && st.tabActive]}>
            {!!quiz[id] && <Ionicons name="checkmark-circle" size={14} color={isQuiz ? colors.green : colors.gold} />}
            <Text style={[st.tabText, isQuiz && st.tabTextActive]}>Kiểm tra{quiz[id] ? ` ${quiz[id].best}/${quiz[id].total}` : ''}</Text>
          </Pressable>
        </ScrollView>
      </View>

      <ScrollView ref={scrollRef} contentContainerStyle={{ padding: 18, paddingBottom: 24 }}>
        {isQuiz ? <Quiz key={id} lesson={id} /> : <PageView page={current} />}
        {isPlan && <PracticeCard lesson={id} />}
        {isPlan && (
          <View style={st.notes}>
            <Text style={st.notesTitle}>Ghi chú của bạn</Text>
            <Text style={st.label}>Kết quả</Text>
            <TextInput
              style={st.input}
              placeholder="Ví dụ: 7/10 bóng chạm tốt"
              placeholderTextColor={colors.muted}
              value={notes[id]?.result ?? ''}
              onChangeText={(t) => setNotes(id, { result: t, review: notes[id]?.review ?? '' })}
            />
            <Text style={st.label}>Lỗi cần ôn</Text>
            <TextInput
              style={[st.input, { minHeight: 70 }]}
              multiline
              placeholder="Một lỗi ưu tiên cần sửa ở buổi sau"
              placeholderTextColor={colors.muted}
              value={notes[id]?.review ?? ''}
              onChangeText={(t) => setNotes(id, { result: notes[id]?.result ?? '', review: t })}
            />
          </View>
        )}
      </ScrollView>

      <View style={[st.footer, { paddingBottom: Math.max(insets.bottom, 12) }]}>
        {isQuiz ? (
          <Pressable onPress={() => setPage(page - 1)} style={st.doneBtn}>
            <Ionicons name="arrow-back" size={20} color={colors.muted} />
            <Text style={{ color: colors.ink, fontWeight: '600' }}>Trang trước</Text>
          </Pressable>
        ) : (
          <Pressable onPress={() => toggleDone(id, page)} style={st.doneBtn} accessibilityRole="checkbox" accessibilityState={{ checked: isDone }}>
            <Ionicons name={isDone ? 'checkmark-circle' : 'ellipse-outline'} size={22} color={isDone ? colors.greenMid : colors.muted} />
            <Text style={{ color: colors.ink, fontWeight: '600' }}>Đã học</Text>
          </Pressable>
        )}
        <Pressable onPress={goNext} style={({ pressed }) => [st.next, pressed && { opacity: 0.85 }]}>
          <Text style={st.nextText}>{page === lesson.pages.length - 1 ? 'Làm kiểm tra' : !isLastPage ? 'Trang tiếp' : nextLesson ? `Sang buổi ${nextLesson.id}` : 'Hoàn thành khóa học'}</Text>
          <Ionicons name="arrow-forward" size={18} color="#fff" />
        </Pressable>
      </View>
    </View>
  );
}

const st = StyleSheet.create({
  header: { backgroundColor: colors.card, borderBottomWidth: 1, borderBottomColor: colors.line, paddingTop: 12 },
  lessonTitle: { fontSize: 15, fontWeight: '700', color: colors.muted, paddingHorizontal: 18 },
  tabs: { paddingHorizontal: 14, paddingVertical: 10, gap: 8 },
  tab: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 14, paddingVertical: 8, borderRadius: 999, backgroundColor: colors.greenSoft },
  tabActive: { backgroundColor: colors.green },
  tabText: { color: colors.green, fontWeight: '600', fontSize: 14 },
  tabTextActive: { color: '#fff' },
  notes: { backgroundColor: colors.card, borderRadius: radius, padding: 16, marginTop: 14, borderWidth: 1, borderColor: colors.line },
  notesTitle: { fontSize: 16, fontWeight: '700', color: colors.green, marginBottom: 6 },
  label: { fontSize: 13, color: colors.muted, marginTop: 8, marginBottom: 4 },
  input: { borderWidth: 1, borderColor: colors.line, borderRadius: 10, padding: 10, fontSize: 15, color: colors.ink, backgroundColor: '#FBFCFB', textAlignVertical: 'top' },
  footer: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingTop: 12, backgroundColor: colors.card, borderTopWidth: 1, borderTopColor: colors.line },
  doneBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, padding: 6 },
  next: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: colors.green, paddingHorizontal: 18, paddingVertical: 12, borderRadius: 999 },
  nextText: { color: '#fff', fontWeight: '700', fontSize: 15 },
});
