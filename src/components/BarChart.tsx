import { StyleSheet, Text, View } from 'react-native';

import type { Bar } from '@/lib/stats';
import { colors } from '@/lib/theme';

type Props = {
  data: Bar[];
  color?: string;
  height?: number;
  /** Show every Nth x-axis label (1 = all). */
  labelEvery?: number;
  formatValue?: (v: number) => string;
};

export function BarChart({ data, color = colors.accent, height = 120, labelEvery = 1, formatValue }: Props) {
  const max = Math.max(1, ...data.map((d) => d.value));
  const showValues = data.length <= 12;

  return (
    <View>
      <View style={[styles.bars, { height }]}>
        {data.map((d, i) => (
          <View key={i} style={styles.col}>
            {showValues && d.value > 0 && (
              <Text style={styles.value} numberOfLines={1}>
                {formatValue ? formatValue(d.value) : d.value}
              </Text>
            )}
            <View
              style={[
                styles.bar,
                {
                  height: d.value > 0 ? Math.max(3, (d.value / max) * (height - 18)) : 2,
                  backgroundColor: d.value > 0 ? color : colors.border,
                },
              ]}
            />
          </View>
        ))}
      </View>
      <View style={styles.labels}>
        {data.map((d, i) => (
          <Text key={i} style={styles.label} numberOfLines={1}>
            {i % labelEvery === 0 ? d.label : ''}
          </Text>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  bars: { flexDirection: 'row', alignItems: 'flex-end', gap: 3 },
  col: { flex: 1, alignItems: 'center', justifyContent: 'flex-end' },
  bar: { width: '100%', borderRadius: 3 },
  value: { color: colors.muted, fontSize: 10, marginBottom: 2 },
  labels: { flexDirection: 'row', gap: 3, marginTop: 6 },
  label: { flex: 1, color: colors.muted, fontSize: 10, textAlign: 'center' },
});
