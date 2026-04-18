import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Image,
  Dimensions,
  TouchableOpacity,
  StatusBar,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { ShopStackParamList } from '../../navigation/types';
import { useTheme } from '../../hooks/useTheme';
import { AppTheme } from '../../theme/lightTheme';

type Props = NativeStackScreenProps<ShopStackParamList, 'ProductImages'>;

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

const ProductImagesScreen: React.FC<Props> = ({ route, navigation }) => {
  const { images, initialIndex = 0 } = route.params;
  const theme = useTheme() as { theme: AppTheme };
  const { colors, typography, spacing, borderRadius } = theme.theme;

  const [activeIndex, setActiveIndex] = useState(initialIndex);
  const [isZoomed, setIsZoomed] = useState(false);
  const flatListRef = useRef<FlatList>(null);

  const styles = makeStyles(colors, typography, spacing, borderRadius);

  const handleScroll = (event: any) => {
    const index = Math.round(event.nativeEvent.contentOffset.x / SCREEN_WIDTH);
    setActiveIndex(index);
  };

  const handleThumbnailPress = (index: number) => {
    setActiveIndex(index);
    flatListRef.current?.scrollToIndex({ index, animated: true });
  };

  const toggleZoom = () => {
    setIsZoomed(!isZoomed);
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#000000" />

      {/* Close Button */}
      <TouchableOpacity style={styles.closeButton} onPress={() => navigation.goBack()}>
        <Text style={styles.closeIcon}>✕</Text>
      </TouchableOpacity>

      {/* Image Counter */}
      <View style={styles.counter}>
        <Text style={styles.counterText}>{activeIndex + 1} / {images.length}</Text>
      </View>

      {/* Main Image Gallery */}
      <FlatList
        ref={flatListRef}
        data={images}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        initialScrollIndex={initialIndex}
        getItemLayout={(_, index) => ({
          length: SCREEN_WIDTH,
          offset: SCREEN_WIDTH * index,
          index,
        })}
        onMomentumScrollEnd={handleScroll}
        keyExtractor={(_, index) => index.toString()}
        renderItem={({ item }) => (
          <TouchableOpacity
            activeOpacity={1}
            onPress={toggleZoom}
            style={styles.imageContainer}
          >
            <Image
              source={{ uri: item }}
              style={[styles.fullImage, isZoomed && styles.zoomedImage]}
              resizeMode={isZoomed ? 'contain' : 'contain'}
            />
          </TouchableOpacity>
        )}
      />

      {/* Thumbnail Strip */}
      {images.length > 1 && (
        <View style={styles.thumbnailContainer}>
          <FlatList
            data={images}
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.thumbnailList}
            keyExtractor={(_, index) => `thumb-${index}`}
            renderItem={({ item, index }) => (
              <TouchableOpacity
                style={[
                  styles.thumbnail,
                  index === activeIndex && styles.thumbnailActive,
                ]}
                onPress={() => handleThumbnailPress(index)}
              >
                <Image
                  source={{ uri: item }}
                  style={styles.thumbnailImage}
                  resizeMode="cover"
                />
              </TouchableOpacity>
            )}
          />
        </View>
      )}
    </View>
  );
};

const makeStyles = (
  colors: AppTheme['colors'],
  typography: AppTheme['typography'],
  spacing: AppTheme['spacing'],
  borderRadius: AppTheme['borderRadius'],
) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: '#000000',
    },
    closeButton: {
      position: 'absolute',
      top: 50,
      left: spacing.screenPadding,
      zIndex: 10,
      width: 36,
      height: 36,
      borderRadius: 18,
      backgroundColor: 'rgba(0,0,0,0.5)',
      justifyContent: 'center',
      alignItems: 'center',
    },
    closeIcon: {
      color: '#FFFFFF',
      fontSize: 18,
      fontWeight: 'bold',
    },
    counter: {
      position: 'absolute',
      top: 50,
      right: spacing.screenPadding,
      zIndex: 10,
      backgroundColor: 'rgba(0,0,0,0.5)',
      borderRadius: borderRadius.full,
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.xs,
    },
    counterText: {
      fontFamily: typography.fontFamily.medium,
      fontSize: typography.fontSize.sm,
      color: '#FFFFFF',
    },
    imageContainer: {
      width: SCREEN_WIDTH,
      height: SCREEN_HEIGHT,
      justifyContent: 'center',
      alignItems: 'center',
    },
    fullImage: {
      width: SCREEN_WIDTH,
      height: SCREEN_HEIGHT * 0.6,
    },
    zoomedImage: {
      width: SCREEN_WIDTH,
      height: SCREEN_HEIGHT * 0.85,
    },
    thumbnailContainer: {
      position: 'absolute',
      bottom: 40,
      left: 0,
      right: 0,
    },
    thumbnailList: {
      paddingHorizontal: spacing.screenPadding,
      gap: spacing.sm,
    },
    thumbnail: {
      width: 56,
      height: 56,
      borderRadius: borderRadius.md,
      overflow: 'hidden',
      borderWidth: 2,
      borderColor: 'transparent',
      opacity: 0.6,
    },
    thumbnailActive: {
      borderColor: colors.primary,
      opacity: 1,
    },
    thumbnailImage: {
      width: '100%',
      height: '100%',
    },
  });

export default ProductImagesScreen;
