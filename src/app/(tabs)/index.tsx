import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Chips } from '../../components/Chips';
import { NewsCard } from '../../components/NewsCard';
import { TournamentCard } from '../../components/TournamentCard';
import { lessons, niceTitle } from '../../content';
import { byDate, domesticFirst, timeAgo, tournamentStatus, type Region } from '../../content/live';
import { alertsSupported } from '../../lib/alerts';
import { authEnabled } from '../../lib/auth';
import { useLive } from '../../lib/live';
import { useProgress } from '../../lib/progress';
import { colors, radius } from '../../lib/theme';

const FILTERS: { key: 'all' | Region; label: string }[] = [
  { key: 'all', label: 'Tất cả' },
  { key: 'vn', label: 'Trong nước' },
  { key: 'intl', label: 'Quốc tế' },
];

/** Số tin nổi bật nằm trên phần lịch giải */
const TOP = 3;

export default function Home() {
  const insets = useSafeAreaInsets();
  const { news, tournaments, loading, failed, refresh } = useLive();
  const { last } = useProgress();
  const [region, setRegion] = useState<'all' | Region>('all');
  const [pulling, setPulling] = useState(false);

  const items = useMemo(() => (region === 'all' ? domesticFirst(news.items) : news.items.filter((i) => i.region === region)), [news, region]);
  const upcoming = useMemo(
    () => tournaments.tournaments.filter((t) => t.region === 'vn' && tournamentStatus(t) !== 'past').sort(byDate).slice(0, 6),
    [tournaments],
  );
  const lesson = lessons.find((l) => l.id === last?.lesson) ?? lessons[0];

  const onPull = async () => {
    setPulling(true);
    await refresh();
    setPulling(false);
  };

  return (
    <View style={{ flex: 1 }}>
      <View style={[st.top, { paddingTop: insets.top + 12 }]}>
        <View style={{ flex: 1 }}>
          <Text style={st.brand}>LOUIS GOLF ACADEMY</Text>
          <Text style={st.heading}>Tin golf hôm nay</Text>
          <Text style={st.updated}>{failed ? 'Chưa kết nối được, đang xem bản đã lưu' : `Cập nhật ${timeAgo(news.generatedAt).toLowerCase()}`}</Text>
        </View>
        {authEnabled && (
          <Pressable onPress={() => router.push('/account')} style={st.refresh} accessibilityRole="button" accessibilityLabel="Tài khoản">
            <Ionicons name="person-outline" size={22} color="#fff" />
          </Pressable>
        )}
        {alertsSupported && (
          <Pressable onPress={() => router.push('/alerts')} style={st.refresh} accessibilityRole="button" accessibilityLabel="Cài đặt thông báo">
            <Ionicons name="notifications-outline" size={22} color="#fff" />
          </Pressable>
        )}
        <Pressable onPress={refresh} disabled={loading} style={st.refresh} accessibilityRole="button" accessibilityLabel="Tải tin mới">
          {loading ? <ActivityIndicator color="#fff" /> : <Ionicons name="refresh" size={22} color="#fff" />}
        </Pressable>
      </View>

      <FlatList
        data={items.slice(TOP)}
        keyExtractor={(i) => i.id}
        contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 32 }}
        refreshControl={<RefreshControl refreshing={pulling} onRefresh={onPull} tintColor={colors.green} colors={[colors.green]} />}
        renderItem={({ item }) => <NewsCard item={item} />}
        ListHeaderComponent={
          <View>
            <Chips options={FILTERS} value={region} onChange={setRegion} />
            {items.slice(0, TOP).map((n, i) => (
              <NewsCard key={n.id} item={n} lead={i === 0} />
            ))}
            {items.length === 0 && <Text style={st.empty}>Chưa có tin trong mục này.</Text>}

            {upcoming.length > 0 && (
              <>
                <View style={st.sectionRow}>
                  <Text style={st.section}>Giải golf tại Việt Nam</Text>
                  <Pressable onPress={() => router.push('/tournaments')} hitSlop={10} accessibilityRole="link">
                    <Text style={st.more}>Xem lịch đầy đủ</Text>
                  </Pressable>
                </View>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -16 }} contentContainerStyle={{ gap: 10, paddingHorizontal: 16 }}>
                  {upcoming.map((t) => (
                    <TournamentCard key={t.id} item={t} compact />
                  ))}
                </ScrollView>
              </>
            )}

            <Pressable
              style={({ pressed }) => [st.learn, pressed && { opacity: 0.85 }]}
              onPress={() => router.push({ pathname: '/lesson/[id]', params: { id: String(lesson.id), page: String(last?.page ?? 0) } })}
            >
              <Ionicons name="play-circle" size={28} color={colors.green} />
              <Text style={st.learnText} numberOfLines={2}>
                {last ? 'Học tiếp' : 'Bắt đầu học'}: Buổi {lesson.id} · {niceTitle(lesson.title)}
              </Text>
              <Ionicons name="chevron-forward" size={18} color={colors.muted} />
            </Pressable>
            {items.length > TOP && <Text style={[st.section, { marginTop: 22, marginBottom: 10 }]}>Tin khác</Text>}
          </View>
        }
      />
    </View>
  );
}

const st = StyleSheet.create({
  top: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: colors.green, paddingHorizontal: 20, paddingBottom: 16 },
  brand: { color: colors.gold, fontSize: 12, fontWeight: '800', letterSpacing: 1.5 },
  heading: { color: '#fff', fontSize: 26, fontWeight: '800', marginTop: 2 },
  updated: { color: 'rgba(255,255,255,0.85)', fontSize: 13, marginTop: 2 },
  refresh: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255,255,255,0.15)' },
  learn: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: colors.greenSoft, borderRadius: radius, padding: 12, marginTop: 16 },
  learnText: { flex: 1, color: colors.green, fontWeight: '700', fontSize: 15 },
  sectionRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 12, marginBottom: 10 },
  section: { fontSize: 18, fontWeight: '800', color: colors.ink },
  more: { color: colors.greenMid, fontWeight: '700', fontSize: 14 },
  empty: { color: colors.muted, textAlign: 'center', padding: 24 },
});
