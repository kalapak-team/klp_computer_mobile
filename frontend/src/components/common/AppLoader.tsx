import React from 'react';
import { View, ActivityIndicator, Text, StyleSheet } from 'react-native';
import { useTheme } from '../../hooks/useTheme';

interface AppLoaderProps {
  message?: string;
  fullScreen?: boolean;
  size?: 'small' | 'large';
}

const AppLoader: React.FC<AppLoaderProps> = ({ message, fullScreen = false, size = 'large' }) => {
  const { theme } = useTheme();
  return (
    <View style={[styles.container, fullScreen && styles.fullScreen, { backgroundColor: fullScreen ? theme.colors.background : 'transparent' }]}>
      <ActivityIndicator size={size} color={theme.colors.primary} />
      {message && <Text style={[styles.message, { color: theme.colors.textSecondary }]}>{message}</Text>}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { alignItems: 'center', justifyContent: 'center', padding: 20 },
  fullScreen: { flex: 1 },
  message: { marginTop: 12, fontFamily: 'Inter_400Regular', fontSize: 14 },
});

export default AppLoader;
