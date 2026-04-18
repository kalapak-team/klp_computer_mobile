import React, { useState } from 'react';
import { View, TextInput, Text, StyleSheet, TouchableOpacity, TextInputProps, ViewStyle } from 'react-native';
import { useTheme } from '../../hooks/useTheme';

interface AppInputProps extends TextInputProps {
  label?: string;
  error?: string;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  containerStyle?: ViewStyle;
  isPassword?: boolean;
}

const AppInput: React.FC<AppInputProps> = ({
  label, error, leftIcon, rightIcon, containerStyle, isPassword, style, ...props
}) => {
  const { theme } = useTheme();
  const [focused, setFocused] = useState(false);
  const [secureEntry, setSecureEntry] = useState(isPassword);

  return (
    <View style={[{ marginBottom: 16 }, containerStyle]}>
      {label && <Text style={{ fontFamily: 'Inter_500Medium', fontSize: 14, color: theme.colors.text, marginBottom: 6 }}>{label}</Text>}
      <View style={{
        flexDirection: 'row', alignItems: 'center', backgroundColor: theme.colors.surface,
        borderWidth: 1.5, borderColor: error ? theme.colors.error : focused ? theme.colors.primary : theme.colors.border,
        borderRadius: 12, paddingHorizontal: 14, height: 50,
      }}>
        {leftIcon && <View style={{ marginRight: 10 }}>{leftIcon}</View>}
        <TextInput
          style={[{ flex: 1, fontFamily: 'Inter_400Regular', fontSize: 15, color: theme.colors.text, paddingVertical: 0 }, style]}
          placeholderTextColor={theme.colors.textMuted}
          onFocus={() => setFocused(true)} onBlur={() => setFocused(false)}
          secureTextEntry={secureEntry} {...props}
        />
        {isPassword && (
          <TouchableOpacity onPress={() => setSecureEntry(!secureEntry)}>
            <Text style={{ color: theme.colors.textSecondary, fontSize: 13 }}>{secureEntry ? 'Show' : 'Hide'}</Text>
          </TouchableOpacity>
        )}
        {rightIcon && <View style={{ marginLeft: 10 }}>{rightIcon}</View>}
      </View>
      {error && <Text style={{ fontFamily: 'Inter_400Regular', fontSize: 12, color: theme.colors.error, marginTop: 4 }}>{error}</Text>}
    </View>
  );
};

export default AppInput;
