import Ionicons from '@expo/vector-icons/Ionicons';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { videoSource } from '../content';
import { openVideo } from '../lib/openVideo';
import { useProgress } from '../lib/progress';
import { colors } from '../lib/theme';

export function VideoCard({ title, note, url, meta }: { title: string; note?: string; url: string; meta?: string }) {
  const { watched, markWatched } = useProgress();
  const seen = !!watched[url];
  return (
    <Pressable
      accessibilityRole="link"
      onPress={() => {
        markWatched(url);
        openVideo(url);
      }}
      style={({ pressed }) => [st.card, pressed && { opacity: 0.85 }]}
    >
      <View style={[st.play, seen && { backgroundColor: colors.greenMid }]}>
        <Ionicons name={seen ? 'checkmark' : 'play'} size={18} color="#fff" />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={st.title}>{title}</Text>
        {!!note && <Text style={st.note}>{note}</Text>}
        <Text style={st.meta}>
          {videoSource(url)}
          {meta ? ` · ${meta}` : ''}
          {seen ? ' · Đã xem' : ''}
        </Text>
      </View>
      <Ionicons name="open-outline" size={16} color={colors.muted} />
    </Pressable>
  );
}

const st = StyleSheet.create({
  card: { flexDirection: 'row', gap: 12, alignItems: 'center', backgroundColor: '#fff', borderRadius: 12, padding: 12, marginBottom: 8, borderWidth: 1, borderColor: colors.line },
  play: { width: 38, height: 38, borderRadius: 19, backgroundColor: '#C0392B', alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 15, fontWeight: '700', color: colors.ink },
  note: { fontSize: 13, color: colors.ink, marginTop: 2, lineHeight: 18 },
  meta: { fontSize: 12, color: colors.muted, marginTop: 4 },
});
