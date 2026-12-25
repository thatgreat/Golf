import { View } from 'react-native';
import { colors } from '../lib/theme';

export function ProgressBar({ value, height = 6, track = colors.line, fill = colors.greenMid }: { value: number; height?: number; track?: string; fill?: string }) {
  return (
    <View style={{ height, borderRadius: height, backgroundColor: track, overflow: 'hidden' }}>
      <View style={{ width: `${Math.round(Math.min(1, Math.max(0, value)) * 100)}%`, height, backgroundColor: fill }} />
    </View>
  );
}
