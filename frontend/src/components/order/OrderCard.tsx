import React from 'react';
import { View, Text, TouchableOpacity, Image, StyleSheet } from 'react-native';
import { useTheme } from '../../hooks/useTheme';
import { Order } from '../../types/order';
import OrderStatusBadge from './OrderStatusBadge';

interface OrderCardProps {
  order: Order;
  onPress: () => void;
}

const OrderCard: React.FC<OrderCardProps> = ({ order, onPress }) => {
  const { theme } = useTheme();
  return (
    <TouchableOpacity onPress={onPress} style={[styles.container, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }]}>
      <View style={styles.header}>
        <Text style={[styles.orderNumber, { color: theme.colors.text }]}>#{order.order_number}</Text>
        <OrderStatusBadge status={order.status} />
      </View>
      <View style={styles.items}>
        {order.items.slice(0, 2).map((item) => (
          <View key={item.id} style={styles.itemRow}>
            {item.product_image ? <Image source={{ uri: item.product_image }} style={styles.itemImage} /> :
              <View style={[styles.itemImage, { backgroundColor: theme.colors.surfaceVariant }]} />}
            <View style={{ flex: 1, marginLeft: 8 }}>
              <Text style={[styles.itemName, { color: theme.colors.text }]} numberOfLines={1}>{item.product_name}</Text>
              <Text style={{ color: theme.colors.textSecondary, fontSize: 12 }}>x{item.quantity} · ${item.unit_price.toFixed(2)}</Text>
            </View>
          </View>
        ))}
        {order.items.length > 2 && <Text style={{ color: theme.colors.textMuted, fontSize: 12, marginTop: 4 }}>+{order.items.length - 2} more items</Text>}
      </View>
      <View style={styles.footer}>
        <Text style={{ color: theme.colors.textMuted, fontSize: 12 }}>{new Date(order.created_at).toLocaleDateString()}</Text>
        <Text style={[styles.total, { color: theme.colors.primary }]}>${order.total.toFixed(2)}</Text>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: { borderRadius: 12, borderWidth: 1, padding: 14, marginHorizontal: 16, marginBottom: 12 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  orderNumber: { fontSize: 14, fontFamily: 'Inter_600SemiBold' },
  items: { marginBottom: 10 },
  itemRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 6 },
  itemImage: { width: 40, height: 40, borderRadius: 6 },
  itemName: { fontSize: 13, fontFamily: 'Inter_500Medium' },
  footer: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderTopWidth: 1, borderTopColor: '#eee', paddingTop: 10 },
  total: { fontSize: 16, fontFamily: 'Inter_700Bold' },
});

export default OrderCard;
