import React from 'react';
import { View, Text, Image, StyleSheet } from 'react-native';
import { useTheme } from '../../hooks/useTheme';
import { OrderItem } from '../../types/order';

interface OrderItemRowProps {
  item: OrderItem;
}

const OrderItemRow: React.FC<OrderItemRowProps> = ({ item }) => {
  const { theme } = useTheme();
  return (
    <View style={[styles.container, { borderColor: theme.colors.border }]}>
      {item.product_image ? <Image source={{ uri: item.product_image }} style={styles.image} /> :
        <View style={[styles.image, { backgroundColor: theme.colors.surfaceVariant, alignItems: 'center', justifyContent: 'center' }]}><Text>📱</Text></View>}
      <View style={styles.info}>
        <Text style={[styles.name, { color: theme.colors.text }]} numberOfLines={2}>{item.product_name}</Text>
        {item.variant_name && <Text style={{ color: theme.colors.textSecondary, fontSize: 12 }}>{item.variant_name}</Text>}
        <View style={styles.priceRow}>
          <Text style={{ color: theme.colors.textSecondary, fontSize: 13 }}>x{item.quantity}</Text>
          <Text style={[styles.price, { color: theme.colors.primary }]}>${item.total_price.toFixed(2)}</Text>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flexDirection: 'row', padding: 12, borderBottomWidth: 1 },
  image: { width: 60, height: 60, borderRadius: 8 },
  info: { flex: 1, marginLeft: 12, justifyContent: 'center' },
  name: { fontSize: 14, fontFamily: 'Inter_500Medium', marginBottom: 2 },
  priceRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 4 },
  price: { fontSize: 15, fontFamily: 'Inter_700Bold' },
});

export default OrderItemRow;
