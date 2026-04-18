import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useTranslation } from 'react-i18next';
import { ProfileStackParamList } from '../../navigation/types';
import { useTheme } from '../../hooks/useTheme';
import { useLocale } from '../../hooks/useLocale';
import { AppTheme } from '../../theme/lightTheme';

type Props = NativeStackScreenProps<ProfileStackParamList, 'Language'>;

const LANGUAGES = [
  { code: 'en', name: 'English', flag: '🇺🇸' },
  { code: 'km', name: 'ខ្មែរ (Khmer)', flag: '🇰🇭' },
];

const LanguageScreen: React.FC<Props> = () => {
  const { t } = useTranslation();
  const theme = useTheme() as { theme: AppTheme };
  const { colors, typography, spacing, borderRadius } = theme.theme;
  const { locale, changeLocale } = useLocale();

  const handleSelect = async (code: string) => {
    await changeLocale(code);
  };

  const renderLanguage = ({ item }: { item: typeof LANGUAGES[0] }) => {
    const isSelected = locale === item.code;

    return (
      <TouchableOpacity
        style={[styles.langItem, {
          backgroundColor: colors.surface,
          borderColor: isSelected ? colors.primary : colors.border,
          borderRadius: borderRadius.lg,
        }]}
        onPress={() => handleSelect(item.code)}
        activeOpacity={0.7}
      >
        <Text style={styles.flag}>{item.flag}</Text>
        <Text style={[styles.langName, { color: colors.text, ...typography.body, flex: 1 }]}>{item.name}</Text>
        {isSelected && (
          <View style={[styles.checkCircle, { backgroundColor: colors.primary }]}>
            <Text style={styles.checkIcon}>✓</Text>
          </View>
        )}
      </TouchableOpacity>
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <FlatList
        data={LANGUAGES}
        keyExtractor={(item) => item.code}
        renderItem={renderLanguage}
        contentContainerStyle={styles.listContent}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  listContent: { padding: 16 },
  langItem: { flexDirection: 'row', alignItems: 'center', padding: 16, marginBottom: 12, borderWidth: 1.5 },
  flag: { fontSize: 28, marginRight: 12 },
  langName: { fontWeight: '500' },
  checkCircle: { width: 24, height: 24, borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
  checkIcon: { color: '#FFF', fontSize: 14, fontWeight: '700' },
});

export default LanguageScreen;
