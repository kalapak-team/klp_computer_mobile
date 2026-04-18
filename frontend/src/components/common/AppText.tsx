import React from 'react';
import { Text, TextProps, TextStyle } from 'react-native';
import { useTheme } from '../../hooks/useTheme';

interface AppTextProps extends TextProps {
  variant?: 'h1' | 'h2' | 'h3' | 'body' | 'caption' | 'label';
  color?: string;
  align?: 'left' | 'center' | 'right';
  weight?: 'regular' | 'medium' | 'semiBold' | 'bold';
}

const AppText: React.FC<AppTextProps> = ({ variant = 'body', color, align, weight, style, children, ...props }) => {
  const { theme } = useTheme();
  const variants: Record<string, TextStyle> = {
    h1: { fontSize: 28, fontFamily: 'Inter_700Bold', lineHeight: 36 },
    h2: { fontSize: 22, fontFamily: 'Inter_600SemiBold', lineHeight: 30 },
    h3: { fontSize: 18, fontFamily: 'Inter_600SemiBold', lineHeight: 26 },
    body: { fontSize: 14, fontFamily: 'Inter_400Regular', lineHeight: 22 },
    caption: { fontSize: 12, fontFamily: 'Inter_400Regular', lineHeight: 18 },
    label: { fontSize: 13, fontFamily: 'Inter_500Medium', lineHeight: 20 },
  };
  const fonts: Record<string, string> = { regular: 'Inter_400Regular', medium: 'Inter_500Medium', semiBold: 'Inter_600SemiBold', bold: 'Inter_700Bold' };

  return (
    <Text style={[variants[variant], { color: color || theme.colors.text }, align ? { textAlign: align } : undefined, weight ? { fontFamily: fonts[weight] } : undefined, style]} {...props}>
      {children}
    </Text>
  );
};

export default AppText;
