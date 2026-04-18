import React from 'react';
import { View, Text } from 'react-native';
import { useTheme } from '../../hooks/useTheme';

interface StockBadgeProps {
  stock: number;
  lowStockThreshold?: number;
}

const StockBadge: React.FC<StockBadgeProps> = ({ stock, lowStockThreshold = 5 }) => {
  const { theme } = useTheme();
  let label: string, color: string, bgColor: string;

  if (stock <= 0) {
    label = 'Out of Stock'; color = theme.colors.error; bgColor = theme.colors.error + '15';
  } else if (stock <= lowStockThreshold) {
    label = `Only ${stock} left`; color = theme.colors.warning; bgColor = theme.colors.warning + '15';
  } else {
    label = 'In Stock'; color = theme.colors.success; bgColor = theme.colors.success + '15';
  }

  return (
    <View style={{ backgroundColor: bgColor, borderRadius: 6, paddingHorizontal: 10, paddingVertical: 4, alignSelf: 'flex-start' }}>
      <Text style={{ color, fontSize: 12, fontFamily: 'Inter_500Medium' }}>{label}</Text>
    </View>
  );
};

export default StockBadge;
