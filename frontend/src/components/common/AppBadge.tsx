import React from 'react';
import { View, Text } from 'react-native';
import { useTheme } from '../../hooks/useTheme';

interface AppBadgeProps {
  count?: number;
  label?: string;
  variant?: 'primary' | 'success' | 'warning' | 'error' | 'info';
  size?: 'small' | 'medium';
}

const AppBadge: React.FC<AppBadgeProps> = ({ count, label, variant = 'primary', size = 'medium' }) => {
  const { theme } = useTheme();
  const colorMap: Record<string, string> = { primary: theme.colors.primary, success: theme.colors.success, warning: theme.colors.warning, error: theme.colors.error, info: theme.colors.info };
  const bg = colorMap[variant];
  const text = count !== undefined ? (count > 99 ? '99+' : String(count)) : label || '';
  const isSmall = size === 'small';

  return (
    <View style={{ backgroundColor: bg, borderRadius: 999, minWidth: isSmall ? 18 : 22, height: isSmall ? 18 : 22, paddingHorizontal: isSmall ? 4 : 6, alignItems: 'center', justifyContent: 'center' }}>
      <Text style={{ color: '#FFF', fontSize: isSmall ? 10 : 12, fontFamily: 'Inter_600SemiBold' }}>{text}</Text>
    </View>
  );
};

export default AppBadge;
