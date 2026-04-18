import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, StatusBar, Platform } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useTheme } from '../../hooks/useTheme';

interface AppHeaderProps {
  title?: string;
  showBack?: boolean;
  rightAction?: React.ReactNode;
  transparent?: boolean;
}

const AppHeader: React.FC<AppHeaderProps> = ({ title, showBack = true, rightAction, transparent = false }) => {
  const { theme, isDarkMode } = useTheme();
  const navigation = useNavigation();
  const statusBarHeight = Platform.OS === 'ios' ? 44 : StatusBar.currentHeight || 0;

  return (
    <View style={[styles.container, { paddingTop: statusBarHeight + 8, backgroundColor: transparent ? 'transparent' : theme.colors.surface, borderBottomColor: transparent ? 'transparent' : theme.colors.border }]}>
      <View style={styles.content}>
        <View style={styles.left}>
          {showBack && navigation.canGoBack() && (
            <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
              <Text style={{ fontSize: 20, color: theme.colors.text }}>←</Text>
            </TouchableOpacity>
          )}
        </View>
        {title && <Text style={[styles.title, { color: theme.colors.text }]} numberOfLines={1}>{title}</Text>}
        <View style={styles.right}>{rightAction}</View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { borderBottomWidth: 1 },
  content: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingBottom: 12 },
  left: { width: 40 },
  right: { width: 40, alignItems: 'flex-end' },
  backBtn: { padding: 4 },
  title: { flex: 1, textAlign: 'center', fontSize: 17, fontFamily: 'Inter_600SemiBold' },
});

export default AppHeader;
