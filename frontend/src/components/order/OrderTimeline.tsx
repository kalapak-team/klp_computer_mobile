import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTheme } from '../../hooks/useTheme';
import { OrderTracking } from '../../types/order';

interface OrderTimelineProps {
  tracking: OrderTracking[];
}

const OrderTimeline: React.FC<OrderTimelineProps> = ({ tracking }) => {
  const { theme } = useTheme();
  const sorted = [...tracking].sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());

  return (
    <View style={styles.container}>
      {sorted.map((item, index) => (
        <View key={item.id} style={styles.item}>
          <View style={styles.indicator}>
            <View style={[styles.dot, { backgroundColor: index === 0 ? theme.colors.primary : theme.colors.border }]} />
            {index < sorted.length - 1 && <View style={[styles.line, { backgroundColor: theme.colors.border }]} />}
          </View>
          <View style={styles.content}>
            <Text style={[styles.status, { color: index === 0 ? theme.colors.primary : theme.colors.text }]}>{item.status}</Text>
            {item.description && <Text style={[styles.description, { color: theme.colors.textSecondary }]}>{item.description}</Text>}
            {item.location && <Text style={[styles.location, { color: theme.colors.textMuted }]}>📍 {item.location}</Text>}
            <Text style={[styles.date, { color: theme.colors.textMuted }]}>{new Date(item.created_at).toLocaleString()}</Text>
          </View>
        </View>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { padding: 16 },
  item: { flexDirection: 'row', minHeight: 60 },
  indicator: { alignItems: 'center', width: 24 },
  dot: { width: 12, height: 12, borderRadius: 6 },
  line: { width: 2, flex: 1, marginVertical: 4 },
  content: { flex: 1, marginLeft: 12, paddingBottom: 16 },
  status: { fontSize: 14, fontFamily: 'Inter_600SemiBold', textTransform: 'capitalize', marginBottom: 2 },
  description: { fontSize: 13, fontFamily: 'Inter_400Regular', marginBottom: 2 },
  location: { fontSize: 12, fontFamily: 'Inter_400Regular', marginBottom: 2 },
  date: { fontSize: 11, fontFamily: 'Inter_400Regular' },
});

export default OrderTimeline;
