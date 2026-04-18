import React from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet } from 'react-native';
import { useTheme } from '../../hooks/useTheme';
import { CartItem as CartItemType } from '../../types/cart';
import QuantityPicker from './QuantityPicker';

interface CartItemProps {
  item: CartItemType;
  onUpdateQuantity: (id: string, quantity: number) => void;
  onRemove: (id: string) => void;
}

const CartItemComponent: React.FC<CartItemProps> = ({ item, onUpdateQuantity, onRemove }) => {
  const { theme } = useTheme();
  const thumbnail = item.product?.images?.[0]?.image_url;

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }]}>
      {thumbnail ? <Image source={{ uri: thumbnail }} style={styles.image} /> :
        <View style={[styles.image, { backgroundColor: theme.colors.surfaceVariant, alignItems: 'center', justifyContent: 'center' }]}><Text>📱</Text></View>}
      <View style={styles.info}>
        <Text style={[styles.name, { color: theme.colors.text }]} numberOfLines={2}>{item.product?.name}</Text>
        {item.variant && <Text style={[styles.variant, { color: theme.colors.textSecondary }]}>{item.variant.name}</Text>}
        <Text style={[styles.price, { color: theme.colors.primary }]}>${item.price.toFixed(2)}</Text>
        <View style={styles.actions}>
          <QuantityPicker quantity={item.quantity} onIncrease={() => onUpdateQuantity(item.id, item.quantity + 1)} onDecrease={() => onUpdateQuantity(item.id, Math.max(1, item.quantity - 1))} />
          <TouchableOpacity onPress={() => onRemove(item.id)}>
            <Text style={{ color: theme.colors.error, fontSize: 13, fontFamily: 'Inter_500Medium' }}>Remove</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flexDirection: 'row', padding: 12, borderBottomWidth: 1 },
  image: { width: 80, height: 80, borderRadius: 10 },
  info: { flex: 1, marginLeft: 12 },
  name: { fontSize: 14, fontFamily: 'Inter_500Medium', marginBottom: 2 },
  variant: { fontSize: 12, marginBottom: 4 },
  price: { fontSize: 16, fontFamily: 'Inter_700Bold', marginBottom: 8 },
  actions: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
});

export default CartItemComponent;
