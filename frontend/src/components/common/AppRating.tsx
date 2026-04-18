import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { useTheme } from '../../hooks/useTheme';

interface AppRatingProps {
  rating: number;
  maxRating?: number;
  size?: number;
  interactive?: boolean;
  onRate?: (rating: number) => void;
  showValue?: boolean;
  count?: number;
}

const AppRating: React.FC<AppRatingProps> = ({ rating, maxRating = 5, size = 18, interactive = false, onRate, showValue = false, count }) => {
  const { theme } = useTheme();
  const stars = Array.from({ length: maxRating }, (_, i) => i + 1);

  return (
    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
      {stars.map((star) => (
        <TouchableOpacity key={star} disabled={!interactive} onPress={() => onRate?.(star)}>
          <Text style={{ fontSize: size, color: star <= rating ? theme.colors.rating : theme.colors.border, marginRight: 2 }}>
            {star <= rating ? '★' : '☆'}
          </Text>
        </TouchableOpacity>
      ))}
      {showValue && <Text style={{ marginLeft: 6, fontSize: 13, fontFamily: 'Inter_500Medium', color: theme.colors.textSecondary }}>{rating.toFixed(1)}</Text>}
      {count !== undefined && <Text style={{ marginLeft: 4, fontSize: 12, fontFamily: 'Inter_400Regular', color: theme.colors.textMuted }}>({count})</Text>}
    </View>
  );
};

export default AppRating;
