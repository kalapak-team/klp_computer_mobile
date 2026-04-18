import React, { useState, useRef, useEffect } from 'react';
import { View, Image, FlatList, Dimensions, StyleSheet, TouchableOpacity } from 'react-native';
import { useTheme } from '../../hooks/useTheme';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

interface Banner {
  id: string;
  title?: string;
  image: string;
  link_type?: string;
  link_value?: string;
}

interface BannerSliderProps {
  banners: Banner[];
  onBannerPress?: (banner: Banner) => void;
  autoPlayInterval?: number;
}

const BannerSlider: React.FC<BannerSliderProps> = ({ banners, onBannerPress, autoPlayInterval = 4000 }) => {
  const { theme } = useTheme();
  const [activeIndex, setActiveIndex] = useState(0);
  const flatListRef = useRef<FlatList>(null);

  useEffect(() => {
    if (banners.length <= 1) return;
    const timer = setInterval(() => {
      const nextIndex = (activeIndex + 1) % banners.length;
      flatListRef.current?.scrollToIndex({ index: nextIndex, animated: true });
      setActiveIndex(nextIndex);
    }, autoPlayInterval);
    return () => clearInterval(timer);
  }, [activeIndex, banners.length, autoPlayInterval]);

  const onViewableItemsChanged = useRef(({ viewableItems }: any) => {
    if (viewableItems.length > 0) setActiveIndex(viewableItems[0].index || 0);
  }).current;

  return (
    <View style={styles.container}>
      <FlatList
        ref={flatListRef} data={banners} horizontal pagingEnabled
        showsHorizontalScrollIndicator={false}
        onViewableItemsChanged={onViewableItemsChanged}
        viewabilityConfig={{ viewAreaCoveragePercentThreshold: 50 }}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <TouchableOpacity activeOpacity={0.9} onPress={() => onBannerPress?.(item)} style={styles.slide}>
            <Image source={{ uri: item.image }} style={styles.image} resizeMode="cover" />
          </TouchableOpacity>
        )}
      />
      <View style={styles.dots}>
        {banners.map((_, i) => (
          <View key={i} style={[styles.dot, { backgroundColor: i === activeIndex ? theme.colors.primary : theme.colors.border }]} />
        ))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { marginBottom: 16 },
  slide: { width: SCREEN_WIDTH - 32, marginHorizontal: 16, borderRadius: 16, overflow: 'hidden' },
  image: { width: '100%', height: 170, borderRadius: 16 },
  dots: { flexDirection: 'row', justifyContent: 'center', marginTop: 10 },
  dot: { width: 8, height: 8, borderRadius: 4, marginHorizontal: 4 },
});

export default BannerSlider;
