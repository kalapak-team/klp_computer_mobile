import React from 'react';
import { TouchableOpacity, Image, StyleSheet, View, Text } from 'react-native';
import { useTheme } from '../../hooks/useTheme';

interface PromoBannerProps {
  image: string;
  title?: string;
  subtitle?: string;
  onPress?: () => void;
}

const PromoBanner: React.FC<PromoBannerProps> = ({ image, title, subtitle, onPress }) => {
  const { theme } = useTheme();
  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.9} style={[styles.container, { backgroundColor: theme.colors.surfaceVariant }]}>
      <Image source={{ uri: image }} style={styles.image} resizeMode="cover" />
      {(title || subtitle) && (
        <View style={styles.overlay}>
          {title && <Text style={styles.title}>{title}</Text>}
          {subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}
        </View>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: { marginHorizontal: 16, borderRadius: 16, overflow: 'hidden', marginBottom: 20 },
  image: { width: '100%', height: 120 },
  overlay: { position: 'absolute', bottom: 0, left: 0, right: 0, padding: 12, backgroundColor: 'rgba(0,0,0,0.4)' },
  title: { color: '#FFF', fontSize: 16, fontFamily: 'Inter_600SemiBold' },
  subtitle: { color: '#FFF', fontSize: 12, fontFamily: 'Inter_400Regular', marginTop: 2 },
});

export default PromoBanner;
