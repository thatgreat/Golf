import { StyleSheet, Text, View } from 'react-native';
import { tournamentDate, tournamentStatus, type Tournament } from '../content/live';
import { colors, radius } from '../lib/theme';

export function TournamentCard({ item, compact = false }: { item: Tournament; compact?: boolean }) {
  const status = tournamentStatus(item);
  return (
    <View style={[st.card, compact ? st.compact : { marginBottom: 10 }, status === 'past' && { opacity: 0.6 }]}>
      <View style={st.row}>
        <Text style={st.date}>{tournamentDate(item)}</Text>
        {status !== 'upcoming' && (
          <View style={[st.badge, status === 'live' && { backgroundColor: '#C0392B' }]}>
            <Text style={st.badgeText}>{status === 'live' ? 'Đang diễn ra' : 'Đã kết thúc'}</Text>
          </View>
        )}
      </View>
      <Text style={st.name} numberOfLines={compact ? 2 : undefined}>
        {item.name}
      </Text>
      <Text style={st.meta}>{item.tour}</Text>
      {!!item.venue && <Text style={st.meta}>Sân: {item.venue}</Text>}
      {!!item.prize && <Text style={st.meta}>Quỹ thưởng: {item.prize}</Text>}
      {!compact && !!item.note && <Text style={st.note}>{item.note}</Text>}
    </View>
  );
}

const st = StyleSheet.create({
  card: { backgroundColor: colors.card, borderRadius: radius, padding: 14, borderWidth: 1, borderColor: colors.line, gap: 4 },
  compact: { width: 240 },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  date: { fontSize: 13, fontWeight: '800', color: colors.greenMid },
  badge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 999, backgroundColor: colors.muted },
  badgeText: { fontSize: 11, fontWeight: '700', color: '#fff' },
  name: { fontSize: 15, lineHeight: 21, fontWeight: '700', color: colors.ink },
  meta: { fontSize: 13, color: colors.muted },
  note: { fontSize: 12, color: '#8A5A0B', marginTop: 2 },
});
