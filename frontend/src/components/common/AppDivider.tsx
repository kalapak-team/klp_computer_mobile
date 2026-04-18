import React from 'react';
import { View, ViewStyle } from 'react-native';
import { useTheme } from '../../hooks/useTheme';

interface AppDividerProps {
  style?: ViewStyle;
  color?: string;
  thickness?: number;
  marginVertical?: number;
}

const AppDivider: React.FC<AppDividerProps> = ({ style, color, thickness = 1, marginVertical = 12 }) => {
  const { theme } = useTheme();
  return <View style={[{ height: thickness, backgroundColor: color || theme.colors.border, marginVertical }, style]} />;
};

export default AppDivider;
