import React, { useState } from 'react';
import { View, Image, FlatList, Dimensions, TouchableOpacity, StyleSheet } from 'react-native';
import { useTheme } from '../../hooks/useTheme';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

interface ProductImageCarouselProps {
  images: string[];
  onImagePress?: (index: number) => void;
}

const ProductImageCarousel: React.FC<ProductImageCarouselProps> = ({ images, onImagePress }) => {
  const { theme } = useTheme();
  const [activeIndex, setActiveIndex] = useState(0);

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.surface }]}>
      <FlatList data={images} horizontal pagingEnabled showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={(e) => setActiveIndex(Math.round(e.nativeEvent.contentOffset.x / SCREEN_WIDTH))}
        keyExtractor={(_, i) => String(i)}
        renderItem={({ item, index }) => (
          <TouchableOpacity activeOpacity={0.95} onPress={() => onImagePress?.(index)}>
            <Image source={{ uri: item }} style={styles.image} resizeMode="contain" />
          </TouchableOpacity>
        )}
      />
      <View style={styles.counter}>
        {images.map((_, i) => (
          <View key={i} style={[styles.dot, { backgroundColor: i === activeIndex ? theme.colors.primary : theme.colors.border }]} />
        ))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { position: 'relative' },
  image: { width: SCREEN_WIDTH, height: SCREEN_WIDTH * 0.85 },
  counter: { flexDirection: 'row', justifyContent: 'center', paddingVertical: 12 },
  dot: { width: 8, height: 8, borderRadius: 4, marginHorizontal: 4 },
});

export default ProductImageCarousel;
