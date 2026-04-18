import React from 'react';
import { View, Text } from 'react-native';
import { useTheme } from '../../hooks/useTheme';

interface OrderStatusBadgeProps {
  status: string;
}

const OrderStatusBadge: React.FC<OrderStatusBadgeProps> = ({ status }) => {
  const { theme } = useTheme();
  const statusConfig: Record<string, { color: string; bg: string; label: string }> = {
    pending: { color: theme.colors.warning, bg: theme.colors.warning + '20', label: 'Pending' },
    confirmed: { color: theme.colors.info, bg: theme.colors.info + '20', label: 'Confirmed' },
    processing: { color: theme.colors.primary, bg: theme.colors.primary + '20', label: 'Processing' },
    shipped: { color: '#9C27B0', bg: '#9C27B020', label: 'Shipped' },
    delivered: { color: theme.colors.success, bg: theme.colors.success + '20', label: 'Delivered' },
    cancelled: { color: theme.colors.error, bg: theme.colors.error + '20', label: 'Cancelled' },
    refunded: { color: theme.colors.textSecondary, bg: theme.colors.textSecondary + '20', label: 'Refunded' },
  };

  const config = statusConfig[status] || { color: theme.colors.textMuted, bg: theme.colors.surfaceVariant, label: status };

  return (
    <View style={{ backgroundColor: config.bg, borderRadius: 6, paddingHorizontal: 10, paddingVertical: 4 }}>
      <Text style={{ color: config.color, fontSize: 11, fontFamily: 'Inter_600SemiBold', textTransform: 'capitalize' }}>{config.label}</Text>
    </View>
  );
};

export default OrderStatusBadge;
