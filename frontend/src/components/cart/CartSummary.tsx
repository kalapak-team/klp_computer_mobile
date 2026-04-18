import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTheme } from '../../hooks/useTheme';
import AppDivider from '../common/AppDivider';

interface CartSummaryProps {
  subtotal: number;
  discount: number;
  shippingFee: number;
  total: number;
  couponCode?: string;
}

const CartSummary: React.FC<CartSummaryProps> = ({ subtotal, discount, shippingFee, total, couponCode }) => {
  const { theme } = useTheme();
  const Row = ({ label, value, bold, color }: { label: string; value: string; bold?: boolean; color?: string }) => (
    <View style={styles.row}>
      <Text style={[styles.label, { color: theme.colors.textSecondary }]}>{label}</Text>
      <Text style={[styles.value, { color: color || theme.colors.text }, bold && styles.bold]}>{value}</Text>
    </View>
  );

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }]}>
      <Text style={[styles.title, { color: theme.colors.text }]}>Order Summary</Text>
      <Row label="Subtotal" value={`$${subtotal.toFixed(2)}`} />
      {discount > 0 && <Row label={couponCode ? `Discount (${couponCode})` : 'Discount'} value={`-$${discount.toFixed(2)}`} color={theme.colors.success} />}
      <Row label="Shipping" value={shippingFee > 0 ? `$${shippingFee.toFixed(2)}` : 'Free'} />
      <AppDivider />
      <Row label="Total" value={`$${total.toFixed(2)}`} bold />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { padding: 16, borderRadius: 12, borderWidth: 1, marginHorizontal: 16, marginVertical: 12 },
  title: { fontSize: 16, fontFamily: 'Inter_600SemiBold', marginBottom: 12 },
  row: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  label: { fontSize: 14, fontFamily: 'Inter_400Regular' },
  value: { fontSize: 14, fontFamily: 'Inter_500Medium' },
  bold: { fontSize: 16, fontFamily: 'Inter_700Bold' },
});

export default CartSummary;
