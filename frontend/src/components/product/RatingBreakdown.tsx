import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTheme } from '../../hooks/useTheme';

interface RatingBreakdownProps {
  average: number;
  total: number;
  breakdown: { [key: number]: number };
}

const RatingBreakdown: React.FC<RatingBreakdownProps> = ({ average, total, breakdown }) => {
  const { theme } = useTheme();
  return (
    <View style={styles.container}>
      <View style={styles.summary}>
        <Text style={[styles.average, { color: theme.colors.text }]}>{average.toFixed(1)}</Text>
        <Text style={{ color: theme.colors.rating, fontSize: 20 }}>{'★'.repeat(Math.round(average))}</Text>
        <Text style={[styles.total, { color: theme.colors.textSecondary }]}>{total} reviews</Text>
      </View>
      <View style={styles.bars}>
        {[5, 4, 3, 2, 1].map((star) => {
          const count = breakdown[star] || 0;
          const percent = total > 0 ? (count / total) * 100 : 0;
          return (
            <View key={star} style={styles.barRow}>
              <Text style={[styles.starLabel, { color: theme.colors.textSecondary }]}>{star}★</Text>
              <View style={[styles.barTrack, { backgroundColor: theme.colors.surfaceVariant }]}>
                <View style={[styles.barFill, { width: `${percent}%`, backgroundColor: theme.colors.rating }]} />
              </View>
              <Text style={[styles.barCount, { color: theme.colors.textMuted }]}>{count}</Text>
            </View>
          );
        })}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flexDirection: 'row', padding: 16 },
  summary: { alignItems: 'center', marginRight: 24 },
  average: { fontSize: 36, fontFamily: 'Inter_700Bold' },
  total: { fontSize: 12, fontFamily: 'Inter_400Regular', marginTop: 4 },
  bars: { flex: 1, justifyContent: 'center' },
  barRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 4 },
  starLabel: { width: 24, fontSize: 12, fontFamily: 'Inter_500Medium' },
  barTrack: { flex: 1, height: 6, borderRadius: 3, marginHorizontal: 8 },
  barFill: { height: 6, borderRadius: 3 },
  barCount: { width: 24, fontSize: 11, textAlign: 'right' },
});

export default RatingBreakdown;
