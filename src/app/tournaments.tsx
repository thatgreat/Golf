import { useMemo, useState } from 'react';
import { SectionList, StyleSheet, Text, View } from 'react-native';
import { Chips } from '../components/Chips';
import { TournamentCard } from '../components/TournamentCard';
import { byDate, tournamentStatus, type Tournament } from '../content/live';
import { useLive } from '../lib/live';
import { colors } from '../lib/theme';

type Filter = 'vn' | 'pro' | 'junior' | 'intl';
const FILTERS: { key: Filter; label: string }[] = [
  { key: 'vn', label: 'Việt Nam' },
  { key: 'pro', label: 'Chuyên nghiệp VN' },
  { key: 'junior', label: 'Giải trẻ VN' },
  { key: 'intl', label: 'Quốc tế' },
];
const match = (t: Tournament, f: Filter) => {
  if (f === 'intl') return t.region === 'intl';
  if (t.region !== 'vn') return false;
  if (f === 'junior') return t.tour === 'VGA Junior Tour';
  if (f === 'pro') return t.tour === 'VGA Tour' || t.tour === 'VGA Development Tour';
  return true;
};

export default function Tournaments() {
  const { tournaments } = useLive();
  const [filter, setFilter] = useState<Filter>('vn');

  const sections = useMemo(() => {
    const list = tournaments.tournaments.filter((t) => match(t, filter)).sort(byDate);
    const groups = new Map<string, Tournament[]>();
    for (const t of list.filter((x) => tournamentStatus(x) !== 'past')) {
      const [y, m] = (t.start ?? t.month ?? '').split('-');
      const title = `Tháng ${Number(m)}/${y}`;
      groups.set(title, [...(groups.get(title) ?? []), t]);
    }
    const past = list.filter((t) => tournamentStatus(t) === 'past').reverse();
    return [...[...groups].map(([title, data]) => ({ title, data })), ...(past.length ? [{ title: 'Đã kết thúc', data: past }] : [])];
  }, [tournaments, filter]);

  const [y, m, d] = tournaments.updatedAt.split('-').map(Number);
  return (
    <SectionList
      sections={sections}
      keyExtractor={(t) => t.id}
      stickySectionHeadersEnabled={false}
      contentContainerStyle={{ padding: 16, paddingBottom: 32 }}
      ListHeaderComponent={
        <View>
          <Text style={st.lead}>
            Lịch dự kiến, tổng hợp từ báo chí ngày {d}/{m}/{y}. Ban tổ chức có thể thay đổi, hãy xác nhận trước khi đăng ký.
          </Text>
          <Chips options={FILTERS} value={filter} onChange={setFilter} />
        </View>
      }
      renderSectionHeader={({ section }) => <Text style={st.section}>{section.title}</Text>}
      renderItem={({ item }) => <TournamentCard item={item} />}
      ListEmptyComponent={<Text style={st.lead}>Chưa có giải trong mục này.</Text>}
    />
  );
}

const st = StyleSheet.create({
  lead: { color: colors.muted, fontSize: 14, lineHeight: 20 },
  section: { fontSize: 15, fontWeight: '800', color: colors.green, marginTop: 14, marginBottom: 8 },
});
