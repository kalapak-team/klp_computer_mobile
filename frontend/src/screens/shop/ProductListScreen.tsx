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
  Modal,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useTranslation } from 'react-i18next';
import { ShopStackParamList } from '../../navigation/types';
import { useTheme } from '../../hooks/useTheme';
import { Product, ProductFilter } from '../../types/product';
import { PaginationMeta } from '../../types/common';
import { productService } from '../../api/services/productService';
import { formatPrice, formatDiscount } from '../../utils/formatPrice';
import { AppTheme } from '../../theme/lightTheme';

type Props = NativeStackScreenProps<ShopStackParamList, 'ProductList'>;

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const CARD_WIDTH = (SCREEN_WIDTH - 48) / 2;

type SortOption = 'price_asc' | 'price_desc' | 'newest' | 'popular' | 'rating';

const ProductListScreen: React.FC<Props> = ({ route, navigation }) => {
  const { categoryId, brandId, title } = route.params;
  const { t } = useTranslation();
  const theme = useTheme() as { theme: AppTheme };
  const { colors, typography, spacing, borderRadius } = theme.theme;

  const [products, setProducts] = useState<Product[]>([]);
  const [meta, setMeta] = useState<PaginationMeta | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [sortBy, setSortBy] = useState<SortOption>('newest');
  const [showSort, setShowSort] = useState(false);
  const [showFilter, setShowFilter] = useState(false);
  const [page, setPage] = useState(1);

  const fetchProducts = useCallback(async (pageNum: number = 1, append: boolean = false) => {
    if (!append) setIsLoading(true);
    else setIsLoadingMore(true);

    try {
      const filters: ProductFilter = {
        sort_by: sortBy,
        page: pageNum,
        per_page: 20,
      };
      if (categoryId) filters.category_id = String(categoryId);
      if (brandId) filters.brand_id = String(brandId);

      const response = await productService.getProducts(filters);
      const newProducts = response.data.data;
      const newMeta = response.data.meta;

      if (append) {
        setProducts((prev) => [...prev, ...newProducts]);
      } else {
        setProducts(newProducts);
      }
      setMeta(newMeta);
    } catch {
      if (!append) setProducts([]);
    } finally {
      setIsLoading(false);
      setIsLoadingMore(false);
    }
  }, [categoryId, brandId, sortBy]);

  useEffect(() => {
    setPage(1);
    fetchProducts(1, false);
  }, [fetchProducts]);

  React.useLayoutEffect(() => {
    if (title) navigation.setOptions({ title });
  }, [navigation, title]);

  const handleLoadMore = () => {
    if (!isLoadingMore && meta && page < meta.last_page) {
      const nextPage = page + 1;
      setPage(nextPage);
      fetchProducts(nextPage, true);
    }
  };

  const sortOptions: { key: SortOption; label: string }[] = [
    { key: 'newest', label: t('sort.newest', { defaultValue: 'Newest' }) },
    { key: 'price_asc', label: t('sort.priceLowHigh', { defaultValue: 'Price: Low → High' }) },
    { key: 'price_desc', label: t('sort.priceHighLow', { defaultValue: 'Price: High → Low' }) },
    { key: 'popular', label: t('sort.popular', { defaultValue: 'Most Popular' }) },
    { key: 'rating', label: t('sort.rating', { defaultValue: 'Highest Rated' }) },
  ];

  const styles = makeStyles(colors, typography, spacing, borderRadius);

  const renderProduct = ({ item }: { item: Product }) => (
    <TouchableOpacity
      style={styles.productCard}
      onPress={() => navigation.navigate('ProductDetail', { slug: item.slug })}
      activeOpacity={0.8}
    >
      <View style={styles.imageContainer}>
        {item.images?.[0] ? (
          <Image source={{ uri: item.images[0].image_url }} style={styles.productImage} resizeMode="cover" />
        ) : (
          <View style={styles.imagePlaceholder}><Text style={{ fontSize: 28 }}>📱</Text></View>
        )}
        {item.sale_price && (
          <View style={styles.discountBadge}>
            <Text style={styles.discountText}>{formatDiscount(item.price, item.sale_price)}</Text>
          </View>
        )}
      </View>
      <View style={styles.productInfo}>
        <Text style={styles.productName} numberOfLines={2}>{item.name}</Text>
        <View style={styles.priceRow}>
          <Text style={styles.price}>{formatPrice(item.sale_price || item.price)}</Text>
          {item.sale_price && <Text style={styles.originalPrice}>{formatPrice(item.price)}</Text>}
        </View>
        <View style={styles.ratingRow}>
          <Text style={{ fontSize: 10 }}>⭐</Text>
          <Text style={styles.ratingText}>{item.average_rating.toFixed(1)}</Text>
          <Text style={styles.reviewCount}>({item.review_count})</Text>
        </View>
      </View>
    </TouchableOpacity>
  );

  const renderFooter = () => {
    if (!isLoadingMore) return null;
    return (
      <View style={styles.loadingMore}>
        <ActivityIndicator size="small" color={colors.primary} />
        <Text style={styles.loadingMoreText}>{t('common.loadingMore', { defaultValue: 'Loading more...' })}</Text>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      {/* Sort & Filter Bar */}
      <View style={styles.toolbar}>
        <TouchableOpacity style={styles.toolButton} onPress={() => setShowSort(true)}>
          <Text style={styles.toolIcon}>↕️</Text>
          <Text style={styles.toolText}>{t('common.sort', { defaultValue: 'Sort' })}</Text>
        </TouchableOpacity>
        <View style={styles.toolDivider} />
        <TouchableOpacity style={styles.toolButton} onPress={() => setShowFilter(true)}>
          <Text style={styles.toolIcon}>⚙️</Text>
          <Text style={styles.toolText}>{t('common.filter', { defaultValue: 'Filter' })}</Text>
        </TouchableOpacity>
      </View>

      {isLoading ? (
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      ) : products.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyIcon}>📦</Text>
          <Text style={styles.emptyTitle}>{t('product.noProducts', { defaultValue: 'No Products Found' })}</Text>
          <Text style={styles.emptyDesc}>{t('product.tryDifferentFilters', { defaultValue: 'Try adjusting your filters' })}</Text>
        </View>
      ) : (
        <FlatList
          data={products}
          renderItem={renderProduct}
          keyExtractor={(item) => item.id}
          numColumns={2}
          contentContainerStyle={styles.list}
          columnWrapperStyle={styles.columnWrapper}
          showsVerticalScrollIndicator={false}
          onEndReached={handleLoadMore}
          onEndReachedThreshold={0.3}
          ListFooterComponent={renderFooter}
        />
      )}

      {/* Sort Bottom Sheet */}
      <Modal visible={showSort} transparent animationType="slide" onRequestClose={() => setShowSort(false)}>
        <TouchableOpacity style={styles.modalOverlay} activeOpacity={1} onPress={() => setShowSort(false)}>
          <View style={styles.bottomSheet}>
            <View style={styles.sheetHandle} />
            <Text style={styles.sheetTitle}>{t('common.sortBy', { defaultValue: 'Sort By' })}</Text>
            {sortOptions.map((opt) => (
              <TouchableOpacity
                key={opt.key}
                style={styles.sheetOption}
                onPress={() => { setSortBy(opt.key); setShowSort(false); }}
              >
                <Text style={[styles.sheetOptionText, sortBy === opt.key && styles.sheetOptionActive]}>
                  {opt.label}
                </Text>
                {sortBy === opt.key && <Text style={styles.checkIcon}>✓</Text>}
              </TouchableOpacity>
            ))}
          </View>
        </TouchableOpacity>
      </Modal>

      {/* Filter Bottom Sheet */}
      <Modal visible={showFilter} transparent animationType="slide" onRequestClose={() => setShowFilter(false)}>
        <TouchableOpacity style={styles.modalOverlay} activeOpacity={1} onPress={() => setShowFilter(false)}>
          <View style={styles.bottomSheet}>
            <View style={styles.sheetHandle} />
            <Text style={styles.sheetTitle}>{t('common.filter', { defaultValue: 'Filter' })}</Text>
            <Text style={styles.filterPlaceholder}>
              {t('filter.comingSoon', { defaultValue: 'Advanced filters coming soon' })}
            </Text>
          </View>
        </TouchableOpacity>
      </Modal>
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
    centerContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    toolbar: {
      flexDirection: 'row', backgroundColor: colors.surface,
      borderBottomWidth: 1, borderBottomColor: colors.border,
    },
    toolButton: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: spacing.md, gap: spacing.xs },
    toolDivider: { width: 1, backgroundColor: colors.border, marginVertical: spacing.sm },
    toolIcon: { fontSize: 14 },
    toolText: { fontFamily: typography.fontFamily.medium, fontSize: typography.fontSize.sm, color: colors.text },
    list: { padding: spacing.screenPadding },
    columnWrapper: { justifyContent: 'space-between', marginBottom: spacing.base },
    productCard: { width: CARD_WIDTH, backgroundColor: colors.surface, borderRadius: borderRadius.lg, overflow: 'hidden' },
    imageContainer: { width: '100%', height: 150, position: 'relative' },
    productImage: { width: '100%', height: '100%' },
    imagePlaceholder: { width: '100%', height: '100%', backgroundColor: colors.surfaceVariant, justifyContent: 'center', alignItems: 'center' },
    discountBadge: { position: 'absolute', top: spacing.sm, left: spacing.sm, backgroundColor: colors.error, borderRadius: borderRadius.sm, paddingHorizontal: 6, paddingVertical: 2 },
    discountText: { fontFamily: typography.fontFamily.bold, fontSize: typography.fontSize.xs, color: '#FFFFFF' },
    productInfo: { padding: spacing.cardPadding },
    productName: { fontFamily: typography.fontFamily.medium, fontSize: typography.fontSize.sm, color: colors.text, marginBottom: spacing.xs, height: 34 },
    priceRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginBottom: 2 },
    price: { fontFamily: typography.fontFamily.bold, fontSize: typography.fontSize.base, color: colors.primary },
    originalPrice: { fontFamily: typography.fontFamily.regular, fontSize: typography.fontSize.xs, color: colors.textMuted, textDecorationLine: 'line-through' },
    ratingRow: { flexDirection: 'row', alignItems: 'center', gap: 2 },
    ratingText: { fontFamily: typography.fontFamily.medium, fontSize: typography.fontSize.xs, color: colors.rating },
    reviewCount: { fontFamily: typography.fontFamily.regular, fontSize: typography.fontSize.xs, color: colors.textMuted },
    loadingMore: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', paddingVertical: spacing.xl, gap: spacing.sm },
    loadingMoreText: { fontFamily: typography.fontFamily.regular, fontSize: typography.fontSize.sm, color: colors.textSecondary },
    emptyContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingHorizontal: spacing['3xl'] },
    emptyIcon: { fontSize: 56, marginBottom: spacing.base },
    emptyTitle: { fontFamily: typography.fontFamily.semiBold, fontSize: typography.fontSize.lg, color: colors.text, marginBottom: spacing.sm },
    emptyDesc: { fontFamily: typography.fontFamily.regular, fontSize: typography.fontSize.base, color: colors.textSecondary, textAlign: 'center' },
    modalOverlay: { flex: 1, backgroundColor: colors.overlay, justifyContent: 'flex-end' },
    bottomSheet: { backgroundColor: colors.surface, borderTopLeftRadius: borderRadius['2xl'], borderTopRightRadius: borderRadius['2xl'], paddingBottom: spacing['3xl'], paddingHorizontal: spacing.screenPadding },
    sheetHandle: { width: 40, height: 4, borderRadius: 2, backgroundColor: colors.border, alignSelf: 'center', marginTop: spacing.md, marginBottom: spacing.xl },
    sheetTitle: { fontFamily: typography.fontFamily.semiBold, fontSize: typography.fontSize.lg, color: colors.text, marginBottom: spacing.base },
    sheetOption: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: spacing.md, borderBottomWidth: 1, borderBottomColor: colors.border },
    sheetOptionText: { fontFamily: typography.fontFamily.regular, fontSize: typography.fontSize.base, color: colors.text },
    sheetOptionActive: { fontFamily: typography.fontFamily.semiBold, color: colors.primary },
    checkIcon: { fontSize: 16, color: colors.primary, fontWeight: 'bold' },
    filterPlaceholder: { fontFamily: typography.fontFamily.regular, fontSize: typography.fontSize.base, color: colors.textSecondary, textAlign: 'center', paddingVertical: spacing['3xl'] },
  });

export default ProductListScreen;
