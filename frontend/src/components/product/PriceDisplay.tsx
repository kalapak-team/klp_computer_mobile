import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTheme } from '../../hooks/useTheme';

interface PriceDisplayProps {
  price: number;
  salePrice?: number;
  size?: 'small' | 'medium' | 'large';
  currency?: string;
}

const PriceDisplay: React.FC<PriceDisplayProps> = ({ price, salePrice, size = 'medium', currency = '$' }) => {
  const { theme } = useTheme();
  const hasDiscount = salePrice !== undefined && salePrice < price;
  const fontSize = size === 'small' ? 14 : size === 'large' ? 24 : 18;

  return (
    <View style={styles.container}>
      <Text style={[{ fontSize, fontFamily: 'Inter_700Bold', color: theme.colors.primary }]}>
        {currency}{(hasDiscount ? salePrice : price).toFixed(2)}
      </Text>
      {hasDiscount && (
        <Text style={[styles.oldPrice, { color: theme.colors.textMuted, fontSize: fontSize * 0.7 }]}>{currency}{price.toFixed(2)}</Text>
      )}
      {hasDiscount && (
        <View style={[styles.discountBadge, { backgroundColor: theme.colors.error + '20' }]}>
          <Text style={[styles.discountText, { color: theme.colors.error }]}>-{Math.round(((price - salePrice!) / price) * 100)}%</Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flexDirection: 'row', alignItems: 'center' },
  oldPrice: { textDecorationLine: 'line-through', marginLeft: 8 },
  discountBadge: { borderRadius: 4, paddingHorizontal: 6, paddingVertical: 2, marginLeft: 8 },
  discountText: { fontSize: 11, fontFamily: 'Inter_600SemiBold' },
});

export default PriceDisplay;
