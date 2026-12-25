import Ionicons from '@expo/vector-icons/Ionicons';
import { Image } from 'expo-image';
import { useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const LEVELS = [1, 2, 3];

/** Hình trong bài: bấm để mở toàn màn hình, phóng 1x/2x/3x và kéo để xem chi tiết */
export function ZoomImage({ source, ar, caption }: { source: number; ar: number; caption?: string }) {
  const [open, setOpen] = useState(false);
  const [level, setLevel] = useState(1);
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const w = (width - 24) * LEVELS[level - 1];

  return (
    <>
      <Pressable onPress={() => setOpen(true)} accessibilityRole="imagebutton" accessibilityLabel={caption ? `Phóng to: ${caption}` : 'Phóng to hình'}>
        <Image source={source} style={{ width: '100%', aspectRatio: ar }} contentFit="contain" />
        <View style={st.badge}>
          <Ionicons name="expand" size={14} color="#fff" />
        </View>
      </Pressable>
      <Modal visible={open} animationType="fade" onRequestClose={() => setOpen(false)} supportedOrientations={['portrait', 'landscape']}>
        <View style={[st.modal, { paddingTop: insets.top + 8, paddingBottom: insets.bottom + 8 }]}>
          <View style={st.bar}>
            <View style={st.levels}>
              {LEVELS.map((l) => (
                <Pressable key={l} onPress={() => setLevel(l)} style={[st.level, level === l && st.levelOn]}>
                  <Text style={[st.levelText, level === l && { color: '#000' }]}>{l}x</Text>
                </Pressable>
              ))}
            </View>
            <Pressable onPress={() => setOpen(false)} hitSlop={12} accessibilityLabel="Đóng">
              <Ionicons name="close" size={28} color="#fff" />
            </Pressable>
          </View>
          <ScrollView style={{ flex: 1 }} contentContainerStyle={{ flexGrow: 1, justifyContent: 'center' }} maximumZoomScale={4} minimumZoomScale={1}>
            <ScrollView horizontal contentContainerStyle={{ paddingHorizontal: 12, alignItems: 'center' }}>
              <View style={{ backgroundColor: '#fff', borderRadius: 8 }}>
                <Image source={source} style={{ width: w, aspectRatio: ar }} contentFit="contain" />
              </View>
            </ScrollView>
          </ScrollView>
          {!!caption && <Text style={st.caption}>{caption}</Text>}
        </View>
      </Modal>
    </>
  );
}

const st = StyleSheet.create({
  badge: { position: 'absolute', right: 6, top: 6, backgroundColor: 'rgba(0,0,0,0.45)', borderRadius: 12, padding: 5 },
  modal: { flex: 1, backgroundColor: '#111' },
  bar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 14, marginBottom: 8 },
  levels: { flexDirection: 'row', gap: 6 },
  level: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 999, borderWidth: 1, borderColor: '#666' },
  levelOn: { backgroundColor: '#fff', borderColor: '#fff' },
  levelText: { color: '#fff', fontWeight: '700' },
  caption: { color: '#ddd', fontSize: 13, lineHeight: 18, paddingHorizontal: 16, marginTop: 8 },
});
