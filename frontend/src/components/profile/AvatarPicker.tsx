import React from 'react';
import { View, Image, TouchableOpacity, Text, StyleSheet } from 'react-native';
import { useTheme } from '../../hooks/useTheme';

interface AvatarPickerProps {
  uri?: string;
  name: string;
  size?: number;
  onPress?: () => void;
  editable?: boolean;
}

const AvatarPicker: React.FC<AvatarPickerProps> = ({ uri, name, size = 80, onPress, editable = false }) => {
  const { theme } = useTheme();
  const initials = name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);

  return (
    <TouchableOpacity onPress={onPress} disabled={!editable} style={styles.container}>
      {uri ? (
        <Image source={{ uri }} style={[styles.avatar, { width: size, height: size, borderRadius: size / 2 }]} />
      ) : (
        <View style={[styles.avatar, { width: size, height: size, borderRadius: size / 2, backgroundColor: theme.colors.primary, alignItems: 'center', justifyContent: 'center' }]}>
          <Text style={{ color: '#FFF', fontSize: size * 0.35, fontFamily: 'Inter_700Bold' }}>{initials}</Text>
        </View>
      )}
      {editable && (
        <View style={[styles.editBadge, { backgroundColor: theme.colors.primary }]}>
          <Text style={{ color: '#FFF', fontSize: 12 }}>📷</Text>
        </View>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: { position: 'relative', alignSelf: 'center' },
  avatar: { overflow: 'hidden' },
  editBadge: { position: 'absolute', bottom: 0, right: 0, width: 28, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: '#FFF' },
});

export default AvatarPicker;
