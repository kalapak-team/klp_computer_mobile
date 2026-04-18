import React from 'react';
import { TouchableOpacity, Text, ViewStyle } from 'react-native';
import { useTheme } from '../../hooks/useTheme';

interface AppChipProps {
  label: string;
  selected?: boolean;
  onPress?: () => void;
  style?: ViewStyle;
}

const AppChip: React.FC<AppChipProps> = ({ label, selected = false, onPress, style }) => {
  const { theme } = useTheme();
  return (
    <TouchableOpacity
      onPress={onPress} activeOpacity={0.7}
      style={[{
        paddingHorizontal: 14, paddingVertical: 7, borderRadius: 20,
        backgroundColor: selected ? theme.colors.primary : theme.colors.surfaceVariant,
        borderWidth: 1, borderColor: selected ? theme.colors.primary : theme.colors.border,
        marginRight: 8, marginBottom: 8,
      }, style]}>
      <Text style={{ fontSize: 13, fontFamily: 'Inter_500Medium', color: selected ? '#FFF' : theme.colors.text }}>{label}</Text>
    </TouchableOpacity>
  );
};

export default AppChip;
