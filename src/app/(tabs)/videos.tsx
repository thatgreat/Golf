import { useMemo, useState } from 'react';
import { Pressable, ScrollView, SectionList, StyleSheet, Text, TextInput, View } from 'react-native';
import { VideoCard } from '../../components/VideoCard';
import { lessons, niceTitle, videos } from '../../content';
import { useProgress } from '../../lib/progress';
import { colors } from '../../lib/theme';

const GROUPS = [
  { key: 'all', label: 'Tất cả', ids: lessons.map((l) => l.id) },
  { key: 'base', label: 'Nền tảng & setup', ids: [1, 2, 3, 4] },
  { key: 'iron', label: 'Gậy sắt', ids: [5, 6] },
  { key: 'wood', label: 'Hybrid & Wood', ids: [7, 8] },
  { key: 'driver', label: 'Driver', ids: [9] },
  { key: 'short', label: 'Short game', ids: [10] },
  { key: 'putt', label: 'Putting', ids: [11] },
  { key: 'rules', label: 'Thực chiến & luật', ids: [12] },
];

const norm = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/gi, 'd').toLowerCase();

export default function Videos() {
  const [group, setGroup] = useState('all');
  const [q, setQ] = useState('');
  const { watched } = useProgress();
  const seenCount = videos.filter((v) => watched[v.url]).length;

  const sections = useMemo(() => {
    const ids = GROUPS.find((g) => g.key === group)!.ids;
    const nq = norm(q.trim());
    return lessons
      .filter((l) => ids.includes(l.id))
      .map((l) => ({
        title: `Buổi ${l.id} · ${niceTitle(l.title)}`,
        data: videos.filter((v) => v.lesson === l.id && (!nq || norm(`${v.title} ${v.note} ${v.pageTitle}`).includes(nq))),
      }))
      .filter((s) => s.data.length);
  }, [group, q]);

  return (
    <SectionList
      sections={sections}
      keyExtractor={(v) => v.id}
      stickySectionHeadersEnabled={false}
      contentContainerStyle={{ padding: 16, paddingBottom: 32 }}
      ListHeaderComponent={
        <View>
          <Text style={st.lead}>
            {videos.length} video thị phạm theo từng bài, đã xem {seenCount}. Video chủ yếu tiếng Anh; có thể bật phụ đề nếu trang hỗ trợ.
          </Text>
          <TextInput style={st.search} value={q} onChangeText={setQ} placeholder="Tìm: grip, bunker, driver…" placeholderTextColor={colors.muted} />
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingVertical: 10 }}>
            {GROUPS.map((g) => (
              <Pressable key={g.key} onPress={() => setGroup(g.key)} style={[st.chip, group === g.key && st.chipOn]}>
                <Text style={[st.chipText, group === g.key && { color: '#fff' }]}>{g.label}</Text>
              </Pressable>
            ))}
          </ScrollView>
        </View>
      }
      renderSectionHeader={({ section }) => <Text style={st.section}>{section.title}</Text>}
      renderItem={({ item }) => <VideoCard title={item.title} note={item.note} url={item.url} meta={item.pageTitle} />}
      ListEmptyComponent={<Text style={st.lead}>Không tìm thấy video phù hợp.</Text>}
    />
  );
}

const st = StyleSheet.create({
  lead: { color: colors.muted, fontSize: 14, lineHeight: 20 },
  search: { marginTop: 10, borderWidth: 1, borderColor: colors.line, backgroundColor: '#fff', borderRadius: 999, paddingHorizontal: 16, paddingVertical: 10, fontSize: 15, color: colors.ink },
  chip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 999, backgroundColor: colors.greenSoft },
  chipOn: { backgroundColor: colors.green },
  chipText: { color: colors.green, fontWeight: '600' },
  section: { fontSize: 13, fontWeight: '800', color: colors.green, marginTop: 14, marginBottom: 8 },
});
