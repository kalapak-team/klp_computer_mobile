import React, { useState } from 'react';
import { Image, View, Text, ImageProps, StyleSheet, ActivityIndicator } from 'react-native';
import { useTheme } from '../../hooks/useTheme';

interface AppImageProps extends Omit<ImageProps, 'source'> {
  uri?: string;
  fallback?: any;
  showLoader?: boolean;
}

const AppImage: React.FC<AppImageProps> = ({ uri, fallback, showLoader = true, style, ...props }) => {
  const { theme } = useTheme();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  if (!uri || error) {
    return <View style={[{ backgroundColor: theme.colors.surfaceVariant, alignItems: 'center', justifyContent: 'center' }, style]}>
      {fallback || <Text style={{ color: theme.colors.textMuted, fontSize: 12 }}>No Image</Text>}
    </View>;
  }

  return (
    <View style={style}>
      <Image source={{ uri }} style={[StyleSheet.absoluteFill, { width: '100%', height: '100%' }]}
        onLoadStart={() => setLoading(true)} onLoadEnd={() => setLoading(false)}
        onError={() => { setError(true); setLoading(false); }}
        resizeMode="cover" {...props} />
      {loading && showLoader && (
        <View style={[StyleSheet.absoluteFill, { alignItems: 'center', justifyContent: 'center', backgroundColor: theme.colors.surfaceVariant }]}>
          <ActivityIndicator color={theme.colors.primary} />
        </View>
      )}
    </View>
  );
};

export default AppImage;
