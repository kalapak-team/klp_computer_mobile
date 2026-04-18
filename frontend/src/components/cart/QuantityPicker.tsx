import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useTheme } from '../../hooks/useTheme';

interface QuantityPickerProps {
  quantity: number;
  onIncrease: () => void;
  onDecrease: () => void;
  min?: number;
  max?: number;
}

const QuantityPicker: React.FC<QuantityPickerProps> = ({ quantity, onIncrease, onDecrease, min = 1, max = 99 }) => {
  const { theme } = useTheme();
  return (
    <View style={[styles.container, { borderColor: theme.colors.border }]}>
      <TouchableOpacity onPress={onDecrease} disabled={quantity <= min} style={[styles.btn, { opacity: quantity <= min ? 0.3 : 1 }]}>
        <Text style={[styles.btnText, { color: theme.colors.text }]}>−</Text>
      </TouchableOpacity>
      <Text style={[styles.quantity, { color: theme.colors.text }]}>{quantity}</Text>
      <TouchableOpacity onPress={onIncrease} disabled={quantity >= max} style={[styles.btn, { opacity: quantity >= max ? 0.3 : 1 }]}>
        <Text style={[styles.btnText, { color: theme.colors.text }]}>+</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderRadius: 8 },
  btn: { paddingHorizontal: 10, paddingVertical: 4 },
  btnText: { fontSize: 18, fontFamily: 'Inter_500Medium' },
  quantity: { minWidth: 30, textAlign: 'center', fontSize: 14, fontFamily: 'Inter_600SemiBold' },
});

export default QuantityPicker;
