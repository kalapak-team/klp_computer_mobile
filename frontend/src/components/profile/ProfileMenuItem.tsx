import React from 'react';
import { TouchableOpacity, Text, View, StyleSheet } from 'react-native';
import { useTheme } from '../../hooks/useTheme';

interface ProfileMenuItemProps {
  icon: string;
  title: string;
  subtitle?: string;
  onPress: () => void;
  showArrow?: boolean;
  rightElement?: React.ReactNode;
  danger?: boolean;
}

const ProfileMenuItem: React.FC<ProfileMenuItemProps> = ({ icon, title, subtitle, onPress, showArrow = true, rightElement, danger }) => {
  const { theme } = useTheme();
  return (
    <TouchableOpacity onPress={onPress} style={[styles.container, { borderColor: theme.colors.border }]} activeOpacity={0.6}>
      <Text style={styles.icon}>{icon}</Text>
      <View style={styles.content}>
        <Text style={[styles.title, { color: danger ? theme.colors.error : theme.colors.text }]}>{title}</Text>
        {subtitle && <Text style={[styles.subtitle, { color: theme.colors.textSecondary }]}>{subtitle}</Text>}
      </View>
      {rightElement || (showArrow && <Text style={{ color: theme.colors.textMuted, fontSize: 16 }}>›</Text>)}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: { flexDirection: 'row', alignItems: 'center', paddingVertical: 14, paddingHorizontal: 16, borderBottomWidth: 0.5 },
  icon: { fontSize: 20, marginRight: 14, width: 28, textAlign: 'center' },
  content: { flex: 1 },
  title: { fontSize: 15, fontFamily: 'Inter_500Medium' },
  subtitle: { fontSize: 12, fontFamily: 'Inter_400Regular', marginTop: 2 },
});

export default ProfileMenuItem;
