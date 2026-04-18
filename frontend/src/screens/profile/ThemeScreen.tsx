import React, { useState, useContext } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useTranslation } from 'react-i18next';
import { ProfileStackParamList } from '../../navigation/types';
import { useTheme } from '../../hooks/useTheme';
import { ThemeContext } from '../../contexts/ThemeContext';
import { AppTheme } from '../../theme/lightTheme';

type Props = NativeStackScreenProps<ProfileStackParamList, 'Theme'>;

const THEME_OPTIONS = [
  { key: 'light', label: 'Light Mode', icon: '☀️', preview: '#F8F9FA' },
  { key: 'dark', label: 'Dark Mode', icon: '🌙', preview: '#121212' },
  { key: 'system', label: 'System Default', icon: '📱', preview: undefined },
] as const;

const ThemeScreen: React.FC<Props> = () => {
  const { t } = useTranslation();
  const theme = useTheme() as { theme: AppTheme };
  const { colors, typography, spacing, borderRadius } = theme.theme;
  const themeContext = useContext(ThemeContext);
  const currentTheme = (themeContext as any)?.themeMode || 'system';
  const setThemeMode = (themeContext as any)?.setThemeMode;

  const handleSelect = (key: string) => {
    if (setThemeMode) setThemeMode(key);
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.content}>
        {THEME_OPTIONS.map((option) => {
          const isSelected = currentTheme === option.key;

          return (
            <TouchableOpacity
              key={option.key}
              style={[styles.option, {
                backgroundColor: colors.surface,
                borderColor: isSelected ? colors.primary : colors.border,
                borderRadius: borderRadius.lg,
              }]}
              onPress={() => handleSelect(option.key)}
              activeOpacity={0.7}
            >
              <View style={styles.optionLeft}>
                <Text style={styles.optionIcon}>{option.icon}</Text>
                <View>
                  <Text style={[styles.optionLabel, { color: colors.text, ...typography.body }]}>{option.label}</Text>
                  {option.preview && (
                    <View style={[styles.previewBar, { backgroundColor: option.preview, borderColor: colors.border, borderRadius: borderRadius.sm }]} />
                  )}
                </View>
              </View>
              <View style={[styles.radio, { borderColor: isSelected ? colors.primary : colors.textMuted }]}>
                {isSelected && <View style={[styles.radioInner, { backgroundColor: colors.primary }]} />}
              </View>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 16 },
  option: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 16, marginBottom: 12, borderWidth: 1.5 },
  optionLeft: { flexDirection: 'row', alignItems: 'center' },
  optionIcon: { fontSize: 24, marginRight: 14 },
  optionLabel: { fontWeight: '500', marginBottom: 4 },
  previewBar: { width: 80, height: 8, borderWidth: 1 },
  radio: { width: 22, height: 22, borderRadius: 11, borderWidth: 2, justifyContent: 'center', alignItems: 'center' },
  radioInner: { width: 12, height: 12, borderRadius: 6 },
});

export default ThemeScreen;
