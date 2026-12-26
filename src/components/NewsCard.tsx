import Ionicons from '@expo/vector-icons/Ionicons';
import { Image } from 'expo-image';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { timeAgo, type NewsItem } from '../content/live';
import { openLink } from '../lib/openLink';
import { colors, radius } from '../lib/theme';

export function NewsCard({ item, lead = false }: { item: NewsItem; lead?: boolean }) {
  const [broken, setBroken] = useState(false);
  const image = broken ? undefined : item.image;
  const meta = [item.source, item.publishedAt && timeAgo(item.publishedAt), item.lang === 'en' && 'Tiếng Anh'].filter(Boolean).join(' · ');

  return (
    <Pressable accessibilityRole="link" onPress={() => openLink(item.url)} style={({ pressed }) => [st.card, lead && st.lead, pressed && { opacity: 0.85 }]}>
      {image ? (
        <Image source={image} style={lead ? st.leadImg : st.thumb} contentFit="cover" transition={150} recyclingKey={item.id} onError={() => setBroken(true)} />
      ) : (
        !lead && (
          <View style={[st.thumb, st.placeholder]}>
            <Ionicons name={item.region === 'vn' ? 'golf' : 'globe-outline'} size={26} color={colors.greenMid} />
          </View>
        )
      )}
      <View style={lead ? st.leadBody : { flex: 1, gap: 4 }}>
        <Text style={st.region}>{item.region === 'vn' ? 'TRONG NƯỚC' : 'QUỐC TẾ'}</Text>
        <Text style={lead ? st.leadTitle : st.title} numberOfLines={lead ? 4 : 3}>
          {item.title}
        </Text>
        {lead && !!item.summary && (
          <Text style={st.summary} numberOfLines={3}>
            {item.summary}
          </Text>
        )}
        <Text style={st.meta}>{meta}</Text>
      </View>
    </Pressable>
  );
}

const st = StyleSheet.create({
  card: { flexDirection: 'row', gap: 12, backgroundColor: colors.card, borderRadius: radius, padding: 12, marginBottom: 10, borderWidth: 1, borderColor: colors.line },
  lead: { flexDirection: 'column', padding: 0, gap: 0, overflow: 'hidden' },
  leadImg: { width: '100%', aspectRatio: 16 / 9, backgroundColor: colors.greenSoft },
  leadBody: { padding: 16, gap: 6 },
  thumb: { width: 88, height: 88, borderRadius: 10, backgroundColor: colors.greenSoft },
  placeholder: { alignItems: 'center', justifyContent: 'center' },
  region: { fontSize: 11, fontWeight: '800', letterSpacing: 1, color: colors.greenMid },
  title: { fontSize: 15, lineHeight: 20, fontWeight: '700', color: colors.ink },
  leadTitle: { fontSize: 20, lineHeight: 27, fontWeight: '800', color: colors.ink },
  summary: { fontSize: 14, lineHeight: 20, color: colors.muted },
  meta: { fontSize: 12, color: colors.muted },
});
