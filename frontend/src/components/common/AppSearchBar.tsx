import React from 'react';
import { View, TextInput, TouchableOpacity, Text, StyleSheet } from 'react-native';
import { useTheme } from '../../hooks/useTheme';

interface AppSearchBarProps {
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  onSubmit?: () => void;
  onClear?: () => void;
  autoFocus?: boolean;
}

const AppSearchBar: React.FC<AppSearchBarProps> = ({ value, onChangeText, placeholder = 'Search...', onSubmit, onClear, autoFocus = false }) => {
  const { theme } = useTheme();
  return (
    <View style={[styles.container, { backgroundColor: theme.colors.surfaceVariant, borderColor: theme.colors.border }]}>
      <Text style={{ fontSize: 16, marginRight: 8 }}>🔍</Text>
      <TextInput
        style={[styles.input, { color: theme.colors.text }]}
        value={value} onChangeText={onChangeText} placeholder={placeholder}
        placeholderTextColor={theme.colors.textMuted} onSubmitEditing={onSubmit}
        autoFocus={autoFocus} returnKeyType="search"
      />
      {value.length > 0 && (
        <TouchableOpacity onPress={() => { onChangeText(''); onClear?.(); }}>
          <Text style={{ fontSize: 16, color: theme.colors.textMuted }}>✕</Text>
        </TouchableOpacity>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flexDirection: 'row', alignItems: 'center', borderRadius: 12, paddingHorizontal: 14, height: 44, borderWidth: 1 },
  input: { flex: 1, fontFamily: 'Inter_400Regular', fontSize: 14, paddingVertical: 0 },
});

export default AppSearchBar;
