import React from 'react';
import { TouchableOpacity, Text, StyleSheet, ActivityIndicator, ViewStyle, TextStyle } from 'react-native';
import { useTheme } from '../../hooks/useTheme';

interface AppButtonProps {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost';
  size?: 'small' | 'medium' | 'large';
  loading?: boolean;
  disabled?: boolean;
  icon?: React.ReactNode;
  style?: ViewStyle;
  textStyle?: TextStyle;
  fullWidth?: boolean;
}

const AppButton: React.FC<AppButtonProps> = ({
  title, onPress, variant = 'primary', size = 'medium',
  loading = false, disabled = false, icon, style, textStyle, fullWidth = false,
}) => {
  const { theme } = useTheme();

  const getContainerStyle = (): ViewStyle => {
    const base: ViewStyle = {
      flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
      borderRadius: 12,
      ...(fullWidth && { width: '100%' }),
    };
    const sizes = { small: { paddingHorizontal: 12, paddingVertical: 8, height: 36 }, medium: { paddingHorizontal: 20, paddingVertical: 12, height: 48 }, large: { paddingHorizontal: 24, paddingVertical: 16, height: 56 } };
    const variants: Record<string, ViewStyle> = {
      primary: { backgroundColor: theme.colors.primary },
      secondary: { backgroundColor: theme.colors.secondary },
      outline: { backgroundColor: 'transparent', borderWidth: 1.5, borderColor: theme.colors.primary },
      ghost: { backgroundColor: 'transparent' },
    };
    return { ...base, ...sizes[size], ...variants[variant], ...(disabled && { opacity: 0.5 }) };
  };

  const getTextStyle = (): TextStyle => {
    const sizes = { small: { fontSize: 13 }, medium: { fontSize: 15 }, large: { fontSize: 17 } };
    const colors: Record<string, string> = {
      primary: '#FFFFFF', secondary: '#FFFFFF',
      outline: theme.colors.primary, ghost: theme.colors.primary,
    };
    return { fontFamily: 'Inter_600SemiBold', color: colors[variant], ...sizes[size] };
  };

  return (
    <TouchableOpacity style={[getContainerStyle(), style]} onPress={onPress} disabled={disabled || loading} activeOpacity={0.7}>
      {loading ? <ActivityIndicator color={variant === 'primary' || variant === 'secondary' ? '#FFF' : theme.colors.primary} /> : (
        <>
          {icon && <>{icon}</>}
          <Text style={[getTextStyle(), icon ? { marginLeft: 8 } : undefined, textStyle]}>{title}</Text>
        </>
      )}
    </TouchableOpacity>
  );
};

export default AppButton;
