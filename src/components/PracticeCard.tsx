import Ionicons from '@expo/vector-icons/Ionicons';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { getLesson, getPractice } from '../content';
import { useProgress } from '../lib/progress';
import { colors, radius } from '../lib/theme';

const fmt = (iso: string) => {
  const d = new Date(iso);
  return `${d.getDate()}/${d.getMonth() + 1}/${d.getFullYear()}`;
};

/** Checklist tự luyện + ghi nhận KPI cho một buổi */
export function PracticeCard({ lesson }: { lesson: number }) {
  const l = getLesson(lesson);
  const practice = l ? getPractice(l) : null;
  const { drills, toggleDrill, resetDrills, kpi, addKpiLog } = useProgress();
  const [note, setNote] = useState('');
  if (!practice) return null;
  const k = kpi[lesson];
  const doneCount = practice.drills.filter((_, i) => drills[`${lesson}-${i}`]).length;

  return (
    <View>
      <View style={st.card}>
        <View style={st.row}>
          <Text style={st.head}>Checklist tự luyện</Text>
          <Text style={st.count}>
            {doneCount}/{practice.drills.length}
          </Text>
        </View>
        {practice.drills.map((d, i) => {
          const on = !!drills[`${lesson}-${i}`];
          return (
            <Pressable key={i} onPress={() => toggleDrill(lesson, i)} style={st.drill} accessibilityRole="checkbox" accessibilityState={{ checked: on }}>
              <Ionicons name={on ? 'checkbox' : 'square-outline'} size={22} color={on ? colors.greenMid : colors.muted} />
              <View style={{ flex: 1 }}>
                <Text style={st.drillTime}>{d.time}</Text>
                <Text style={[st.drillText, on && { color: colors.muted, textDecorationLine: 'line-through' }]}>{d.text}</Text>
              </View>
            </Pressable>
          );
        })}
        {doneCount > 0 && (
          <Pressable onPress={() => resetDrills(lesson)} style={{ alignSelf: 'flex-start', paddingVertical: 6 }}>
            <Text style={{ color: colors.greenMid, fontWeight: '600' }}>Bắt đầu buổi tập mới</Text>
          </Pressable>
        )}
      </View>

      <View style={st.card}>
        <View style={st.row}>
          <Text style={st.head}>KPI buổi {lesson}</Text>
          <View style={[st.badge, k?.status === 'passed' ? st.bPass : k?.status === 'trying' ? st.bTry : null]}>
            <Text style={[st.badgeText, k?.status && k.status !== 'none' && { color: '#fff' }]}>
              {k?.status === 'passed' ? 'Đã đạt' : k?.status === 'trying' ? 'Đang luyện' : 'Chưa kiểm tra'}
            </Text>
          </View>
        </View>
        <Text style={st.kpi}>{practice.kpi}</Text>
        <TextInput
          style={st.input}
          value={note}
          onChangeText={setNote}
          placeholder="Ghi kết quả lần kiểm tra, ví dụ 7/10"
          placeholderTextColor={colors.muted}
        />
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <Pressable
            style={[st.btn, { backgroundColor: colors.greenMid }]}
            onPress={() => {
              addKpiLog(lesson, true, note.trim());
              setNote('');
            }}
          >
            <Ionicons name="checkmark" size={16} color="#fff" />
            <Text style={st.btnText}>Đạt</Text>
          </Pressable>
          <Pressable
            style={[st.btn, { backgroundColor: '#B9770E' }]}
            onPress={() => {
              addKpiLog(lesson, false, note.trim());
              setNote('');
            }}
          >
            <Ionicons name="refresh" size={16} color="#fff" />
            <Text style={st.btnText}>Chưa đạt</Text>
          </Pressable>
        </View>
        {!!k?.logs.length && (
          <View style={{ marginTop: 10 }}>
            <Text style={st.logHead}>Lịch sử</Text>
            {k.logs.slice(0, 5).map((g, i) => (
              <Text key={i} style={st.log}>
                {fmt(g.date)} · {g.passed ? 'Đạt' : 'Chưa đạt'}
                {g.note ? ` · ${g.note}` : ''}
              </Text>
            ))}
          </View>
        )}
      </View>
    </View>
  );
}

const st = StyleSheet.create({
  card: { backgroundColor: colors.card, borderRadius: radius, padding: 14, marginTop: 12, borderWidth: 1, borderColor: colors.line },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  head: { fontSize: 16, fontWeight: '800', color: colors.green },
  count: { fontWeight: '700', color: colors.muted },
  drill: { flexDirection: 'row', gap: 10, paddingVertical: 8, borderTopWidth: 1, borderTopColor: '#EEF1EE' },
  drillTime: { fontSize: 12, fontWeight: '700', color: colors.greenMid },
  drillText: { fontSize: 15, color: colors.ink, lineHeight: 21 },
  kpi: { fontSize: 15, lineHeight: 22, color: colors.ink, marginBottom: 10 },
  badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999, backgroundColor: colors.greenSoft },
  bPass: { backgroundColor: colors.greenMid },
  bTry: { backgroundColor: '#B9770E' },
  badgeText: { fontSize: 12, fontWeight: '700', color: colors.green },
  input: { borderWidth: 1, borderColor: colors.line, borderRadius: 10, padding: 10, fontSize: 15, color: colors.ink, marginBottom: 8, backgroundColor: '#FBFCFB' },
  btn: { flex: 1, flexDirection: 'row', gap: 6, alignItems: 'center', justifyContent: 'center', borderRadius: 999, paddingVertical: 11 },
  btnText: { color: '#fff', fontWeight: '700' },
  logHead: { fontSize: 12, fontWeight: '700', color: colors.muted, marginBottom: 4 },
  log: { fontSize: 13, color: colors.ink, lineHeight: 20 },
});
