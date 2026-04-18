import React, { useState } from 'react';
import { View, TextInput, StyleSheet, Text } from 'react-native';
import { useTheme } from '../../hooks/useTheme';
import AppButton from '../common/AppButton';

interface CouponInputProps {
  onApply: (code: string) => void;
  applied?: string;
  onRemove?: () => void;
  loading?: boolean;
  error?: string;
}

const CouponInput: React.FC<CouponInputProps> = ({ onApply, applied, onRemove, loading, error }) => {
  const { theme } = useTheme();
  const [code, setCode] = useState('');

  if (applied) {
    return (
      <View style={[styles.applied, { backgroundColor: theme.colors.success + '15', borderColor: theme.colors.success }]}>
        <Text style={{ color: theme.colors.success, fontFamily: 'Inter_500Medium', fontSize: 14 }}>✓ Coupon "{applied}" applied</Text>
        <AppButton title="Remove" onPress={() => onRemove?.()} variant="ghost" size="small" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.inputRow}>
        <TextInput
          value={code} onChangeText={setCode} placeholder="Enter coupon code"
          placeholderTextColor={theme.colors.textMuted} autoCapitalize="characters"
          style={[styles.input, { backgroundColor: theme.colors.surfaceVariant, color: theme.colors.text, borderColor: error ? theme.colors.error : theme.colors.border }]}
        />
        <AppButton title="Apply" onPress={() => onApply(code)} size="small" loading={loading} disabled={!code.trim()} />
      </View>
      {error && <Text style={[styles.error, { color: theme.colors.error }]}>{error}</Text>}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { marginHorizontal: 16, marginVertical: 8 },
  inputRow: { flexDirection: 'row', alignItems: 'center' },
  input: { flex: 1, height: 40, borderRadius: 8, borderWidth: 1, paddingHorizontal: 12, marginRight: 8, fontFamily: 'Inter_400Regular', fontSize: 14 },
  error: { fontSize: 12, fontFamily: 'Inter_400Regular', marginTop: 4 },
  applied: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginHorizontal: 16, marginVertical: 8, padding: 12, borderRadius: 8, borderWidth: 1 },
});

export default CouponInput;
