import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Image,
  ActivityIndicator,
  Dimensions,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useTranslation } from 'react-i18next';
import { ShopStackParamList } from '../../navigation/types';
import { useTheme } from '../../hooks/useTheme';
import { Product, ProductFilter } from '../../types/product';
import { productService } from '../../api/services/productService';
import { formatPrice, formatDiscount } from '../../utils/formatPrice';
import { AppTheme } from '../../theme/lightTheme';

type Props = NativeStackScreenProps<ShopStackParamList, 'Category'>;

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const CARD_WIDTH = (SCREEN_WIDTH - 48) / 2;

type SortOption = 'newest' | 'price_asc' | 'price_desc' | 'popular' | 'rating';

const CategoryScreen: React.FC<Props> = ({ route, navigation }) => {
  const { id, name } = route.params;
  const { t } = useTranslation();
  const theme = useTheme() as { theme: AppTheme };
  const { colors, typography, spacing, borderRadius } = theme.theme;

  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [sortBy, setSortBy] = useState<SortOption>('newest');
  const [isGrid, setIsGrid] = useState(true);
  const [showSortMenu, setShowSortMenu] = useState(false);

  const fetchProducts = useCallback(async () => {
    setIsLoading(true);
    try {
      const filters: ProductFilter = {
        category_id: String(id),
        sort_by: sortBy,
      };
      const response = await productService.getProducts(filters);
      setProducts(response.data.data);
    } catch {
      setProducts([]);
    } finally {
      setIsLoading(false);
    }
  }, [id, sortBy]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  React.useLayoutEffect(() => {
    navigation.setOptions({ title: name });
  }, [navigation, name]);

  const sortOptions: { key: SortOption; label: string }[] = [
    { key: 'newest', label: t('sort.newest', { defaultValue: 'Newest' }) },
    { key: 'price_asc', label: t('sort.priceLowHigh', { defaultValue: 'Price: Low → High' }) },
    { key: 'price_desc', label: t('sort.priceHighLow', { defaultValue: 'Price: High → Low' }) },
    { key: 'popular', label: t('sort.popular', { defaultValue: 'Most Popular' }) },
    { key: 'rating', label: t('sort.rating', { defaultValue: 'Highest Rated' }) },
  ];

  const styles = makeStyles(colors, typography, spacing, borderRadius);

  const renderProduct = ({ item }: { item: Product }) => {
    if (!isGrid) {
      return (
        <TouchableOpacity
          style={styles.listCard}
          onPress={() => navigation.navigate('ProductDetail', { slug: item.slug })}
          activeOpacity={0.8}
        >
          <View style={styles.listImageContainer}>
            {item.images?.[0] ? (
              <Image source={{ uri: item.images[0].image_url }} style={styles.listImage} resizeMode="cover" />
            ) : (
              <View style={styles.listImagePlaceholder}><Text style={{ fontSize: 28 }}>📱</Text></View>
            )}
          </View>
          <View style={styles.listInfo}>
            <Text style={styles.listName} numberOfLines={2}>{item.name}</Text>
            <Text style={styles.listPrice}>{formatPrice(item.sale_price || item.price)}</Text>
            {item.sale_price && <Text style={styles.listOriginal}>{formatPrice(item.price)}</Text>}
            <View style={styles.ratingRow}>
              <Text style={{ fontSize: 12 }}>⭐</Text>
              <Text style={styles.ratingText}>{item.average_rating.toFixed(1)} ({item.review_count})</Text>
            </View>
          </View>
        </TouchableOpacity>
      );
    }

    return (
      <TouchableOpacity
        style={styles.gridCard}
        onPress={() => navigation.navigate('ProductDetail', { slug: item.slug })}
        activeOpacity={0.8}
      >
        <View style={styles.gridImageContainer}>
          {item.images?.[0] ? (
            <Image source={{ uri: item.images[0].image_url }} style={styles.gridImage} resizeMode="cover" />
          ) : (
            <View style={styles.gridImagePlaceholder}><Text style={{ fontSize: 28 }}>📱</Text></View>
          )}
          {item.sale_price && (
            <View style={styles.discountBadge}>
              <Text style={styles.discountText}>{formatDiscount(item.price, item.sale_price)}</Text>
            </View>
          )}
        </View>
        <View style={styles.gridInfo}>
          <Text style={styles.gridName} numberOfLines={2}>{item.name}</Text>
          <Text style={styles.gridPrice}>{formatPrice(item.sale_price || item.price)}</Text>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      {/* Toolbar */}
      <View style={styles.toolbar}>
        <TouchableOpacity style={styles.toolButton} onPress={() => setShowSortMenu(!showSortMenu)}>
          <Text style={styles.toolIcon}>↕️</Text>
          <Text style={styles.toolText}>{t('common.sort', { defaultValue: 'Sort' })}</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.toolButton} onPress={() => setIsGrid(!isGrid)}>
          <Text style={styles.toolIcon}>{isGrid ? '☰' : '⊞'}</Text>
          <Text style={styles.toolText}>{isGrid ? t('common.list', { defaultValue: 'List' }) : t('common.grid', { defaultValue: 'Grid' })}</Text>
        </TouchableOpacity>
      </View>

      {/* Sort Menu */}
      {showSortMenu && (
        <View style={styles.sortMenu}>
          {sortOptions.map((opt) => (
            <TouchableOpacity
              key={opt.key}
              style={[styles.sortOption, sortBy === opt.key && styles.sortOptionActive]}
              onPress={() => { setSortBy(opt.key); setShowSortMenu(false); }}
            >
              <Text style={[styles.sortOptionText, sortBy === opt.key && styles.sortOptionTextActive]}>
                {opt.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      )}

      {isLoading ? (
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      ) : products.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyIcon}>📦</Text>
          <Text style={styles.emptyTitle}>{t('product.noProducts', { defaultValue: 'No Products Found' })}</Text>
          <Text style={styles.emptyDesc}>{t('product.noProductsInCategory', { defaultValue: 'No products available in this category yet.' })}</Text>
        </View>
      ) : (
        <FlatList
          data={products}
          renderItem={renderProduct}
          keyExtractor={(item) => item.id}
          numColumns={isGrid ? 2 : 1}
          key={isGrid ? 'grid' : 'list'}
          contentContainerStyle={styles.productList}
          columnWrapperStyle={isGrid ? styles.columnWrapper : undefined}
          showsVerticalScrollIndicator={false}
        />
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
    container: { flex: 1, backgroundColor: colors.background },
    toolbar: {
      flexDirection: 'row',
      justifyContent: 'space-around',
      backgroundColor: colors.surface,
      paddingVertical: spacing.md,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
    toolButton: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
    toolIcon: { fontSize: 14 },
    toolText: { fontFamily: typography.fontFamily.medium, fontSize: typography.fontSize.sm, color: colors.text },
    sortMenu: {
      backgroundColor: colors.surface,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
      paddingHorizontal: spacing.screenPadding,
    },
    sortOption: { paddingVertical: spacing.md, borderBottomWidth: 1, borderBottomColor: colors.border },
    sortOptionActive: { backgroundColor: colors.primary + '10' },
    sortOptionText: { fontFamily: typography.fontFamily.regular, fontSize: typography.fontSize.base, color: colors.text },
    sortOptionTextActive: { fontFamily: typography.fontFamily.semiBold, color: colors.primary },
    centerContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    productList: { padding: spacing.screenPadding },
    columnWrapper: { justifyContent: 'space-between', marginBottom: spacing.base },
    gridCard: { width: CARD_WIDTH, backgroundColor: colors.surface, borderRadius: borderRadius.lg, overflow: 'hidden' },
    gridImageContainer: { width: '100%', height: 150, position: 'relative' },
    gridImage: { width: '100%', height: '100%' },
    gridImagePlaceholder: { width: '100%', height: '100%', backgroundColor: colors.surfaceVariant, justifyContent: 'center', alignItems: 'center' },
    discountBadge: { position: 'absolute', top: spacing.sm, left: spacing.sm, backgroundColor: colors.error, borderRadius: borderRadius.sm, paddingHorizontal: 6, paddingVertical: 2 },
    discountText: { fontFamily: typography.fontFamily.bold, fontSize: typography.fontSize.xs, color: '#FFFFFF' },
    gridInfo: { padding: spacing.cardPadding },
    gridName: { fontFamily: typography.fontFamily.medium, fontSize: typography.fontSize.sm, color: colors.text, marginBottom: spacing.xs, height: 34 },
    gridPrice: { fontFamily: typography.fontFamily.bold, fontSize: typography.fontSize.base, color: colors.primary },
    listCard: { flexDirection: 'row', backgroundColor: colors.surface, borderRadius: borderRadius.lg, marginBottom: spacing.md, overflow: 'hidden' },
    listImageContainer: { width: 120, height: 120 },
    listImage: { width: '100%', height: '100%' },
    listImagePlaceholder: { width: '100%', height: '100%', backgroundColor: colors.surfaceVariant, justifyContent: 'center', alignItems: 'center' },
    listInfo: { flex: 1, padding: spacing.cardPadding, justifyContent: 'center' },
    listName: { fontFamily: typography.fontFamily.medium, fontSize: typography.fontSize.base, color: colors.text, marginBottom: spacing.xs },
    listPrice: { fontFamily: typography.fontFamily.bold, fontSize: typography.fontSize.md, color: colors.primary, marginBottom: 2 },
    listOriginal: { fontFamily: typography.fontFamily.regular, fontSize: typography.fontSize.sm, color: colors.textMuted, textDecorationLine: 'line-through', marginBottom: spacing.xs },
    ratingRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
    ratingText: { fontFamily: typography.fontFamily.medium, fontSize: typography.fontSize.sm, color: colors.textSecondary },
    emptyContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingHorizontal: spacing['3xl'] },
    emptyIcon: { fontSize: 56, marginBottom: spacing.base },
    emptyTitle: { fontFamily: typography.fontFamily.semiBold, fontSize: typography.fontSize.lg, color: colors.text, marginBottom: spacing.sm },
    emptyDesc: { fontFamily: typography.fontFamily.regular, fontSize: typography.fontSize.base, color: colors.textSecondary, textAlign: 'center' },
  });

export default CategoryScreen;
