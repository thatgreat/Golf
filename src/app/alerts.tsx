import { useEffect, useState } from 'react';
import { Linking, Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { alertsSupported, getAlertSettings, saveAlertSettings } from '../lib/alerts';
import { alertsOff, type AlertSettings } from '../lib/alertSettings';
import { useLive } from '../lib/live';
import { colors, radius } from '../lib/theme';

const ROWS: { key: keyof AlertSettings; title: string; sub: string }[] = [
  { key: 'news', title: 'Tin golf mới', sub: 'Kiểm tra vài giờ một lần, ưu tiên tin trong nước. Không báo từ 22 giờ đến 7 giờ.' },
  { key: 'tournaments', title: 'Giải sắp diễn ra', sub: 'Nhắc lúc 9 giờ sáng hôm trước ngày khai mạc, với các giải đã có ngày chính thức.' },
];

export default function Alerts() {
  const { news, tournaments } = useLive();
  const [settings, setSettings] = useState<AlertSettings | null>(null);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<'denied' | 'restricted' | 'error' | null>(null);

  useEffect(() => {
    getAlertSettings().then(setSettings);
  }, []);

  const toggle = async (key: keyof AlertSettings, on: boolean) => {
    const prev = settings ?? alertsOff;
    const next = { ...prev, [key]: on };
    setSettings(next);
    setBusy(true);
    const result = await saveAlertSettings(next, { news, tournaments }).catch(() => 'error' as const);
    setProblem(result === 'ok' ? null : result);
    if (result === 'denied' || result === 'error') setSettings(await getAlertSettings());
    setBusy(false);
  };

  if (!alertsSupported) return <Text style={st.note}>Thông báo chỉ có trên ứng dụng điện thoại, chưa có trên bản web.</Text>;

  return (
    <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 32 }}>
      {ROWS.map((r) => (
        <View key={r.key} style={st.card}>
          <View style={{ flex: 1, gap: 4 }}>
            <Text style={st.title}>{r.title}</Text>
            <Text style={st.sub}>{r.sub}</Text>
          </View>
          <Switch
            value={settings?.[r.key] ?? false}
            disabled={!settings || busy}
            onValueChange={(v) => toggle(r.key, v)}
            trackColor={{ true: colors.greenMid, false: colors.line }}
            accessibilityLabel={r.title}
          />
        </View>
      ))}
      {problem === 'denied' && (
        <View style={st.warn}>
          <Text style={st.warnText}>Điện thoại đang chặn thông báo của ứng dụng. Hãy cho phép trong Cài đặt rồi bật lại.</Text>
          <Pressable onPress={() => Linking.openSettings()} accessibilityRole="button" hitSlop={8}>
            <Text style={st.link}>Mở Cài đặt</Text>
          </Pressable>
        </View>
      )}
      {problem === 'restricted' && (
        <View style={st.warn}>
          <Text style={st.warnText}>Máy đang chặn ứng dụng chạy nền nên chưa báo được tin mới. Lời nhắc giải vẫn hoạt động.</Text>
        </View>
      )}
      {problem === 'error' && (
        <View style={st.warn}>
          <Text style={st.warnText}>Chưa lưu được lựa chọn. Hãy thử lại.</Text>
        </View>
      )}
      <Text style={st.sub}>Điện thoại tự quyết định lúc kiểm tra tin để tiết kiệm pin, nên tin có thể đến chậm. Trên iPhone, vuốt tắt hẳn ứng dụng sẽ tạm dừng việc này.</Text>
    </ScrollView>
  );
}

const st = StyleSheet.create({
  card: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: colors.card, borderRadius: radius, padding: 16, marginBottom: 10, borderWidth: 1, borderColor: colors.line },
  title: { fontSize: 16, fontWeight: '700', color: colors.ink },
  sub: { fontSize: 13, lineHeight: 19, color: colors.muted },
  warn: { backgroundColor: colors.warn, borderRadius: radius, padding: 14, marginBottom: 12, gap: 8 },
  warnText: { fontSize: 14, lineHeight: 20, color: colors.ink },
  link: { color: colors.green, fontWeight: '700' },
  note: { padding: 20, color: colors.muted, fontSize: 15, lineHeight: 22 },
});
