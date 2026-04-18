import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  ActivityIndicator,
  Dimensions,
  FlatList,
  Share,
  Alert,
  Modal,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useTranslation } from 'react-i18next';
import { ShopStackParamList } from '../../navigation/types';
import { useTheme } from '../../hooks/useTheme';
import { useAuth } from '../../hooks/useAuth';
import { useCart } from '../../hooks/useCart';
import { useWishlist } from '../../hooks/useWishlist';
import { Product, ProductVariant, ProductSpecification } from '../../types/product';
import { productService } from '../../api/services/productService';
import { formatPrice, formatDiscount } from '../../utils/formatPrice';
import { AppTheme } from '../../theme/lightTheme';

type Props = NativeStackScreenProps<ShopStackParamList, 'ProductDetail'>;

const { width: SCREEN_WIDTH } = Dimensions.get('window');

type TabKey = 'description' | 'specifications' | 'reviews';

const ProductDetailScreen: React.FC<Props> = ({ route, navigation }) => {
  const { slug } = route.params;
  const { t } = useTranslation();
  const theme = useTheme() as { theme: AppTheme };
  const { colors, typography, spacing, borderRadius } = theme.theme;
  const { isAuthenticated } = useAuth();
  const cart = useCart();
  const { isInWishlist, addToWishlist, removeFromWishlist } = useWishlist();

  const [product, setProduct] = useState<Product | null>(null);
  const [relatedProducts, setRelatedProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [selectedVariant, setSelectedVariant] = useState<ProductVariant | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState<TabKey>('description');
  const [showLoginPrompt, setShowLoginPrompt] = useState(false);
  const [isAddingToCart, setIsAddingToCart] = useState(false);

  const imageListRef = useRef<FlatList>(null);

  const fetchProduct = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await productService.getProductBySlug(slug);
      const prod = response.data.data;
      setProduct(prod);
      if (prod.variants?.length > 0) {
        setSelectedVariant(prod.variants[0]);
      }
      // Fetch related products
      if (prod.category_id) {
        try {
          const relRes = await productService.getProducts({ category_id: prod.category_id, per_page: 6 });
          setRelatedProducts(relRes.data.data.filter((p: Product) => p.id !== prod.id));
        } catch { /* ignore */ }
      }
    } catch (err: any) {
      setError(err?.response?.data?.message || t('product.loadError', { defaultValue: 'Failed to load product' }));
    } finally {
      setIsLoading(false);
    }
  }, [slug, t]);

  useEffect(() => {
    fetchProduct();
  }, [fetchProduct]);

  // Header buttons
  React.useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <View style={{ flexDirection: 'row', gap: 12 }}>
          <TouchableOpacity onPress={handleShare}>
            <Text style={{ fontSize: 20 }}>🔗</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={handleWishlistToggle}>
            <Text style={{ fontSize: 20 }}>
              {product && isInWishlist(product.id) ? '❤️' : '🤍'}
            </Text>
          </TouchableOpacity>
        </View>
      ),
    });
  }, [navigation, product]);

  const handleShare = async () => {
    if (!product) return;
    try {
      await Share.share({ message: `Check out ${product.name} on KLP Computer!`, title: product.name });
    } catch { /* ignore */ }
  };

  const handleWishlistToggle = () => {
    if (!product) return;
    if (isInWishlist(product.id)) {
      removeFromWishlist(product.id);
    } else {
      addToWishlist(product);
    }
  };

  const handleAddToCart = async () => {
    if (!product) return;
    if (!isAuthenticated) {
      setShowLoginPrompt(true);
      return;
    }
    setIsAddingToCart(true);
    try {
      await cart.addToCart?.({
        product_id: product.id,
        variant_id: selectedVariant?.id,
        quantity,
      });
      Alert.alert(t('cart.added', { defaultValue: 'Added to Cart' }), product.name);
    } catch {
      Alert.alert(t('common.error', { defaultValue: 'Error' }), t('cart.addFailed', { defaultValue: 'Failed to add to cart' }));
    } finally {
      setIsAddingToCart(false);
    }
  };

  const currentPrice = selectedVariant?.sale_price || selectedVariant?.price || product?.sale_price || product?.price || 0;
  const originalPrice = selectedVariant?.price || product?.price || 0;
  const hasSale = (selectedVariant?.sale_price || product?.sale_price) != null;
  const currentStock = selectedVariant?.stock ?? product?.stock ?? 0;

  const getStockInfo = () => {
    if (currentStock <= 0) return { label: t('product.outOfStock', { defaultValue: 'Out of Stock' }), color: colors.error };
    if (currentStock <= 5) return { label: t('product.lowStock', { defaultValue: `Low Stock (${currentStock} left)` }), color: colors.warning };
    return { label: t('product.inStock', { defaultValue: 'In Stock' }), color: colors.success };
  };

  const stockInfo = product ? getStockInfo() : null;

  // Group specifications
  const specGroups = Array.isArray(product?.specifications)
    ? product!.specifications.reduce<Record<string, ProductSpecification[]>>((acc, spec) => {
        const group = spec.group || 'General';
        if (!acc[group]) acc[group] = [];
        acc[group].push(spec);
        return acc;
      }, {})
    : {};

  // Rating breakdown (mock from average)
  const ratingBreakdown = product ? [
    { stars: 5, percentage: product.average_rating >= 4.5 ? 60 : 40 },
    { stars: 4, percentage: 25 },
    { stars: 3, percentage: 10 },
    { stars: 2, percentage: 3 },
    { stars: 1, percentage: 2 },
  ] : [];

  const styles = makeStyles(colors, typography, spacing, borderRadius);

  if (isLoading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  if (error || !product) {
    return (
      <View style={styles.centerContainer}>
        <Text style={styles.errorIcon}>⚠️</Text>
        <Text style={styles.errorText}>{error || t('product.notFound', { defaultValue: 'Product not found' })}</Text>
        <TouchableOpacity style={styles.retryButton} onPress={fetchProduct}>
          <Text style={styles.retryText}>{t('common.retry', { defaultValue: 'Retry' })}</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const images = product.images?.length > 0 ? product.images : [{ id: '0', image_url: '', alt_text: '', is_primary: true, sort_order: 0, product_id: product.id }];

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 80 }}>
        {/* Image Carousel */}
        <FlatList
          ref={imageListRef}
          data={images}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          keyExtractor={(item) => item.id}
          onMomentumScrollEnd={(e) => {
            const index = Math.round(e.nativeEvent.contentOffset.x / SCREEN_WIDTH);
            setActiveImageIndex(index);
          }}
          renderItem={({ item, index }) => (
            <TouchableOpacity
              activeOpacity={0.9}
              onPress={() => navigation.navigate('ProductImages', {
                images: product.images.map((img) => img.image_url),
                initialIndex: index,
              })}
            >
              <View style={styles.imageSlide}>
                {item.image_url ? (
                  <Image source={{ uri: item.image_url }} style={styles.productImage} resizeMode="contain" />
                ) : (
                  <View style={styles.imagePlaceholder}><Text style={{ fontSize: 64 }}>📱</Text></View>
                )}
              </View>
            </TouchableOpacity>
          )}
        />
        {/* Image Dots */}
        {images.length > 1 && (
          <View style={styles.dotContainer}>
            {images.map((_, i) => (
              <View key={i} style={[styles.dot, i === activeImageIndex ? styles.dotActive : styles.dotInactive]} />
            ))}
          </View>
        )}

        <View style={styles.content}>
          {/* Brand & Name */}
          {product.brand_name && <Text style={styles.brandLabel}>{product.brand_name}</Text>}
          <Text style={styles.productName}>{product.name}</Text>

          {/* Rating */}
          <View style={styles.ratingRow}>
            <View style={styles.stars}>
              {[1, 2, 3, 4, 5].map((star) => (
                <Text key={star} style={{ fontSize: 16 }}>
                  {star <= Math.round(Number(product.average_rating)) ? '⭐' : '☆'}
                </Text>
              ))}
            </View>
            <Text style={styles.ratingValue}>{Number(product.average_rating).toFixed(1)}</Text>
            <Text style={styles.reviewCountText}>({product.review_count} {t('product.reviews', { defaultValue: 'reviews' })})</Text>
          </View>

          {/* Price */}
          <View style={styles.priceContainer}>
            <Text style={styles.currentPrice}>{formatPrice(currentPrice)}</Text>
            {hasSale && (
              <>
                <Text style={styles.originalPrice}>{formatPrice(originalPrice)}</Text>
                <View style={styles.saleBadge}>
                  <Text style={styles.saleText}>{formatDiscount(originalPrice, currentPrice)}</Text>
                </View>
              </>
            )}
          </View>

          {/* Stock Badge */}
          {stockInfo && (
            <View style={[styles.stockBadge, { backgroundColor: stockInfo.color + '15' }]}>
              <View style={[styles.stockDot, { backgroundColor: stockInfo.color }]} />
              <Text style={[styles.stockText, { color: stockInfo.color }]}>{stockInfo.label}</Text>
            </View>
          )}

          {/* Variants */}
          {product.variants?.length > 0 && (
            <View style={styles.variantSection}>
              <Text style={styles.variantTitle}>{t('product.selectVariant', { defaultValue: 'Select Variant' })}</Text>
              <View style={styles.variantList}>
                {product.variants.map((variant) => {
                  const isSelected = selectedVariant?.id === variant.id;
                  const attrs = Object.entries(variant.attributes);
                  return (
                    <TouchableOpacity
                      key={variant.id}
                      style={[styles.variantChip, isSelected && styles.variantChipSelected]}
                      onPress={() => setSelectedVariant(variant)}
                    >
                      <Text style={[styles.variantChipText, isSelected && styles.variantChipTextSelected]}>
                        {attrs.map(([, v]) => v).join(' / ') || variant.name}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>
          )}

          {/* Quantity */}
          <View style={styles.quantitySection}>
            <Text style={styles.quantityLabel}>{t('product.quantity', { defaultValue: 'Quantity' })}</Text>
            <View style={styles.quantityControls}>
              <TouchableOpacity
                style={styles.quantityButton}
                onPress={() => setQuantity(Math.max(1, quantity - 1))}
                disabled={quantity <= 1}
              >
                <Text style={[styles.quantityButtonText, quantity <= 1 && { color: colors.textMuted }]}>−</Text>
              </TouchableOpacity>
              <Text style={styles.quantityValue}>{quantity}</Text>
              <TouchableOpacity
                style={styles.quantityButton}
                onPress={() => setQuantity(Math.min(currentStock, quantity + 1))}
                disabled={quantity >= currentStock}
              >
                <Text style={[styles.quantityButtonText, quantity >= currentStock && { color: colors.textMuted }]}>+</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Tabs */}
          <View style={styles.tabBar}>
            {(['description', 'specifications', 'reviews'] as TabKey[]).map((tab) => (
              <TouchableOpacity
                key={tab}
                style={[styles.tab, activeTab === tab && styles.tabActive]}
                onPress={() => setActiveTab(tab)}
              >
                <Text style={[styles.tabText, activeTab === tab && styles.tabTextActive]}>
                  {tab === 'description' ? t('product.description', { defaultValue: 'Description' }) :
                   tab === 'specifications' ? t('product.specs', { defaultValue: 'Specifications' }) :
                   t('product.reviews', { defaultValue: 'Reviews' })}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Tab Content */}
          {activeTab === 'description' && (
            <View style={styles.tabContent}>
              <Text style={styles.descriptionText}>{product.description}</Text>
            </View>
          )}

          {activeTab === 'specifications' && (
            <View style={styles.tabContent}>
              {Object.entries(specGroups).map(([group, specs]) => (
                <View key={group} style={styles.specGroup}>
                  <Text style={styles.specGroupTitle}>{group}</Text>
                  {specs.map((spec) => (
                    <View key={spec.id} style={styles.specRow}>
                      <Text style={styles.specKey}>{spec.key}</Text>
                      <Text style={styles.specValue}>{spec.value}</Text>
                    </View>
                  ))}
                </View>
              ))}
              {product.specifications?.length === 0 && (
                <Text style={styles.noContent}>{t('product.noSpecs', { defaultValue: 'No specifications available' })}</Text>
              )}
            </View>
          )}

          {activeTab === 'reviews' && (
            <View style={styles.tabContent}>
              {/* Rating Breakdown */}
              <View style={styles.ratingBreakdown}>
                <View style={styles.ratingOverview}>
                  <Text style={styles.ratingBig}>{Number(product.average_rating).toFixed(1)}</Text>
                  <View style={styles.stars}>
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Text key={star} style={{ fontSize: 14 }}>
                        {star <= Math.round(Number(product.average_rating)) ? '⭐' : '☆'}
                      </Text>
                    ))}
                  </View>
                  <Text style={styles.totalReviews}>{product.review_count} {t('product.reviews', { defaultValue: 'reviews' })}</Text>
                </View>
                <View style={styles.ratingBars}>
                  {ratingBreakdown.map((item) => (
                    <View key={item.stars} style={styles.barRow}>
                      <Text style={styles.barLabel}>{item.stars}⭐</Text>
                      <View style={styles.barTrack}>
                        <View style={[styles.barFill, { width: `${item.percentage}%` }]} />
                      </View>
                      <Text style={styles.barPercent}>{item.percentage}%</Text>
                    </View>
                  ))}
                </View>
              </View>
              <TouchableOpacity
                style={styles.seeAllReviews}
                onPress={() => navigation.navigate('Reviews', { productId: product.id })}
              >
                <Text style={styles.seeAllReviewsText}>
                  {t('product.seeAllReviews', { defaultValue: 'See all reviews →' })}
                </Text>
              </TouchableOpacity>
            </View>
          )}

          {/* Related Products */}
          {relatedProducts.length > 0 && (
            <View style={styles.relatedSection}>
              <Text style={styles.relatedTitle}>{t('product.relatedProducts', { defaultValue: 'Related Products' })}</Text>
              <FlatList
                data={relatedProducts}
                horizontal
                showsHorizontalScrollIndicator={false}
                keyExtractor={(item) => item.id}
                renderItem={({ item }) => (
                  <TouchableOpacity
                    style={styles.relatedCard}
                    onPress={() => navigation.push('ProductDetail', { slug: item.slug })}
                  >
                    <View style={styles.relatedImageContainer}>
                      {item.images?.[0] ? (
                        <Image source={{ uri: item.images[0].image_url }} style={styles.relatedImage} resizeMode="cover" />
                      ) : (
                        <View style={styles.relatedImagePlaceholder}><Text>📱</Text></View>
                      )}
                    </View>
                    <Text style={styles.relatedName} numberOfLines={2}>{item.name}</Text>
                    <Text style={styles.relatedPrice}>{formatPrice(item.sale_price || item.price)}</Text>
                  </TouchableOpacity>
                )}
              />
            </View>
          )}
        </View>
      </ScrollView>

      {/* Sticky Bottom Bar */}
      <View style={styles.bottomBar}>
        <View style={styles.bottomPriceContainer}>
          <Text style={styles.bottomPriceLabel}>{t('product.total', { defaultValue: 'Total' })}</Text>
          <Text style={styles.bottomPrice}>{formatPrice(currentPrice * quantity)}</Text>
        </View>
        <TouchableOpacity
          style={[styles.addToCartButton, (currentStock <= 0 || isAddingToCart) && styles.addToCartDisabled]}
          onPress={handleAddToCart}
          disabled={currentStock <= 0 || isAddingToCart}
          activeOpacity={0.8}
        >
          {isAddingToCart ? (
            <ActivityIndicator color="#FFFFFF" size="small" />
          ) : (
            <Text style={styles.addToCartText}>
              {currentStock <= 0
                ? t('product.outOfStock', { defaultValue: 'Out of Stock' })
                : t('cart.addToCart', { defaultValue: 'Add to Cart' })}
            </Text>
          )}
        </TouchableOpacity>
      </View>

      {/* Login Prompt Modal */}
      <Modal visible={showLoginPrompt} transparent animationType="fade" onRequestClose={() => setShowLoginPrompt(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.loginPrompt}>
            <Text style={styles.loginPromptIcon}>🔒</Text>
            <Text style={styles.loginPromptTitle}>{t('auth.loginRequired', { defaultValue: 'Login Required' })}</Text>
            <Text style={styles.loginPromptMessage}>
              {t('auth.loginToAddToCart', { defaultValue: 'Please login to add items to your cart.' })}
            </Text>
            <TouchableOpacity
              style={styles.loginPromptButton}
              onPress={() => {
                setShowLoginPrompt(false);
                navigation.getParent()?.getParent()?.navigate('Auth', { screen: 'Login' });
              }}
            >
              <Text style={styles.loginPromptButtonText}>{t('auth.login', { defaultValue: 'Login' })}</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => setShowLoginPrompt(false)}>
              <Text style={styles.loginPromptCancel}>{t('common.cancel', { defaultValue: 'Cancel' })}</Text>
            </TouchableOpacity>
          </View>
        </View>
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
    centerContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.background },
    errorIcon: { fontSize: 48, marginBottom: spacing.base },
    errorText: { fontFamily: typography.fontFamily.regular, fontSize: typography.fontSize.base, color: colors.error, textAlign: 'center', marginBottom: spacing.base },
    retryButton: { backgroundColor: colors.primary, borderRadius: borderRadius.lg, paddingHorizontal: spacing.xl, paddingVertical: spacing.md },
    retryText: { fontFamily: typography.fontFamily.semiBold, fontSize: typography.fontSize.base, color: '#FFFFFF' },
    imageSlide: { width: SCREEN_WIDTH, height: 320, backgroundColor: colors.surface },
    productImage: { width: '100%', height: '100%' },
    imagePlaceholder: { width: '100%', height: '100%', backgroundColor: colors.surfaceVariant, justifyContent: 'center', alignItems: 'center' },
    dotContainer: { flexDirection: 'row', justifyContent: 'center', paddingVertical: spacing.md },
    dot: { width: 8, height: 8, borderRadius: 4, marginHorizontal: 3 },
    dotActive: { backgroundColor: colors.primary, width: 20 },
    dotInactive: { backgroundColor: colors.border },
    content: { paddingHorizontal: spacing.screenPadding },
    brandLabel: { fontFamily: typography.fontFamily.medium, fontSize: typography.fontSize.sm, color: colors.primary, marginTop: spacing.base, marginBottom: spacing.xs },
    productName: { fontFamily: typography.fontFamily.bold, fontSize: typography.fontSize.xl, color: colors.text, marginBottom: spacing.md },
    ratingRow: { flexDirection: 'row', alignItems: 'center', marginBottom: spacing.base, gap: spacing.sm },
    stars: { flexDirection: 'row' },
    ratingValue: { fontFamily: typography.fontFamily.semiBold, fontSize: typography.fontSize.base, color: colors.rating },
    reviewCountText: { fontFamily: typography.fontFamily.regular, fontSize: typography.fontSize.sm, color: colors.textSecondary },
    priceContainer: { flexDirection: 'row', alignItems: 'center', marginBottom: spacing.md, gap: spacing.md },
    currentPrice: { fontFamily: typography.fontFamily.bold, fontSize: typography.fontSize['2xl'], color: colors.primary },
    originalPrice: { fontFamily: typography.fontFamily.regular, fontSize: typography.fontSize.md, color: colors.textMuted, textDecorationLine: 'line-through' },
    saleBadge: { backgroundColor: colors.error + '15', borderRadius: borderRadius.sm, paddingHorizontal: spacing.sm, paddingVertical: 2 },
    saleText: { fontFamily: typography.fontFamily.bold, fontSize: typography.fontSize.sm, color: colors.error },
    stockBadge: { flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start', borderRadius: borderRadius.full, paddingHorizontal: spacing.md, paddingVertical: spacing.sm, marginBottom: spacing.base },
    stockDot: { width: 8, height: 8, borderRadius: 4, marginRight: spacing.sm },
    stockText: { fontFamily: typography.fontFamily.medium, fontSize: typography.fontSize.sm },
    variantSection: { marginBottom: spacing.xl },
    variantTitle: { fontFamily: typography.fontFamily.semiBold, fontSize: typography.fontSize.base, color: colors.text, marginBottom: spacing.md },
    variantList: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
    variantChip: { borderWidth: 1.5, borderColor: colors.border, borderRadius: borderRadius.lg, paddingHorizontal: spacing.md, paddingVertical: spacing.sm },
    variantChipSelected: { borderColor: colors.primary, backgroundColor: colors.primary + '10' },
    variantChipText: { fontFamily: typography.fontFamily.medium, fontSize: typography.fontSize.sm, color: colors.text },
    variantChipTextSelected: { color: colors.primary },
    quantitySection: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing.xl },
    quantityLabel: { fontFamily: typography.fontFamily.semiBold, fontSize: typography.fontSize.base, color: colors.text },
    quantityControls: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.surfaceVariant, borderRadius: borderRadius.lg },
    quantityButton: { width: 40, height: 40, justifyContent: 'center', alignItems: 'center' },
    quantityButtonText: { fontFamily: typography.fontFamily.bold, fontSize: typography.fontSize.xl, color: colors.text },
    quantityValue: { fontFamily: typography.fontFamily.semiBold, fontSize: typography.fontSize.md, color: colors.text, minWidth: 32, textAlign: 'center' },
    tabBar: { flexDirection: 'row', borderBottomWidth: 1, borderBottomColor: colors.border, marginBottom: spacing.base },
    tab: { flex: 1, paddingVertical: spacing.md, alignItems: 'center' },
    tabActive: { borderBottomWidth: 2, borderBottomColor: colors.primary },
    tabText: { fontFamily: typography.fontFamily.medium, fontSize: typography.fontSize.sm, color: colors.textSecondary },
    tabTextActive: { color: colors.primary, fontFamily: typography.fontFamily.semiBold },
    tabContent: { minHeight: 120, marginBottom: spacing.xl },
    descriptionText: { fontFamily: typography.fontFamily.regular, fontSize: typography.fontSize.base, color: colors.text, lineHeight: typography.lineHeight.md },
    specGroup: { marginBottom: spacing.base },
    specGroupTitle: { fontFamily: typography.fontFamily.semiBold, fontSize: typography.fontSize.base, color: colors.text, marginBottom: spacing.sm },
    specRow: { flexDirection: 'row', paddingVertical: spacing.sm, borderBottomWidth: 1, borderBottomColor: colors.border },
    specKey: { flex: 1, fontFamily: typography.fontFamily.regular, fontSize: typography.fontSize.sm, color: colors.textSecondary },
    specValue: { flex: 1, fontFamily: typography.fontFamily.medium, fontSize: typography.fontSize.sm, color: colors.text },
    noContent: { fontFamily: typography.fontFamily.regular, fontSize: typography.fontSize.base, color: colors.textMuted, textAlign: 'center', paddingVertical: spacing.xl },
    ratingBreakdown: { flexDirection: 'row', marginBottom: spacing.base },
    ratingOverview: { alignItems: 'center', marginRight: spacing.xl, minWidth: 80 },
    ratingBig: { fontFamily: typography.fontFamily.bold, fontSize: typography.fontSize['4xl'], color: colors.text },
    totalReviews: { fontFamily: typography.fontFamily.regular, fontSize: typography.fontSize.xs, color: colors.textSecondary, marginTop: 2 },
    ratingBars: { flex: 1, justifyContent: 'center', gap: 4 },
    barRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
    barLabel: { fontSize: 12, width: 30 },
    barTrack: { flex: 1, height: 6, borderRadius: 3, backgroundColor: colors.surfaceVariant },
    barFill: { height: 6, borderRadius: 3, backgroundColor: colors.rating },
    barPercent: { fontFamily: typography.fontFamily.regular, fontSize: typography.fontSize.xs, color: colors.textMuted, width: 32, textAlign: 'right' },
    seeAllReviews: { paddingVertical: spacing.md },
    seeAllReviewsText: { fontFamily: typography.fontFamily.semiBold, fontSize: typography.fontSize.base, color: colors.primary },
    relatedSection: { marginTop: spacing.xl, marginBottom: spacing.xl },
    relatedTitle: { fontFamily: typography.fontFamily.semiBold, fontSize: typography.fontSize.lg, color: colors.text, marginBottom: spacing.md },
    relatedCard: { width: 130, marginRight: spacing.md, backgroundColor: colors.surface, borderRadius: borderRadius.lg, padding: spacing.sm },
    relatedImageContainer: { width: '100%', height: 100, borderRadius: borderRadius.md, overflow: 'hidden', marginBottom: spacing.sm },
    relatedImage: { width: '100%', height: '100%' },
    relatedImagePlaceholder: { width: '100%', height: '100%', backgroundColor: colors.surfaceVariant, justifyContent: 'center', alignItems: 'center' },
    relatedName: { fontFamily: typography.fontFamily.medium, fontSize: typography.fontSize.xs, color: colors.text, marginBottom: 2, height: 30 },
    relatedPrice: { fontFamily: typography.fontFamily.bold, fontSize: typography.fontSize.sm, color: colors.primary },
    bottomBar: {
      position: 'absolute', bottom: 0, left: 0, right: 0,
      flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
      backgroundColor: colors.surface, paddingHorizontal: spacing.screenPadding,
      paddingVertical: spacing.md, borderTopWidth: 1, borderTopColor: colors.border,
    },
    bottomPriceContainer: {},
    bottomPriceLabel: { fontFamily: typography.fontFamily.regular, fontSize: typography.fontSize.xs, color: colors.textSecondary },
    bottomPrice: { fontFamily: typography.fontFamily.bold, fontSize: typography.fontSize.lg, color: colors.primary },
    addToCartButton: { backgroundColor: colors.primary, borderRadius: borderRadius.lg, paddingHorizontal: spacing['2xl'], paddingVertical: spacing.md },
    addToCartDisabled: { opacity: 0.5 },
    addToCartText: { fontFamily: typography.fontFamily.semiBold, fontSize: typography.fontSize.base, color: '#FFFFFF' },
    modalOverlay: { flex: 1, backgroundColor: colors.overlay, justifyContent: 'center', alignItems: 'center' },
    loginPrompt: { backgroundColor: colors.surface, borderRadius: borderRadius['2xl'], padding: spacing['2xl'], alignItems: 'center', width: SCREEN_WIDTH - 64 },
    loginPromptIcon: { fontSize: 48, marginBottom: spacing.base },
    loginPromptTitle: { fontFamily: typography.fontFamily.bold, fontSize: typography.fontSize.lg, color: colors.text, marginBottom: spacing.sm },
    loginPromptMessage: { fontFamily: typography.fontFamily.regular, fontSize: typography.fontSize.base, color: colors.textSecondary, textAlign: 'center', marginBottom: spacing.xl },
    loginPromptButton: { backgroundColor: colors.primary, borderRadius: borderRadius.lg, paddingHorizontal: spacing['3xl'], paddingVertical: spacing.md, width: '100%', alignItems: 'center', marginBottom: spacing.md },
    loginPromptButtonText: { fontFamily: typography.fontFamily.semiBold, fontSize: typography.fontSize.md, color: '#FFFFFF' },
    loginPromptCancel: { fontFamily: typography.fontFamily.medium, fontSize: typography.fontSize.base, color: colors.textSecondary },
  });

export default ProductDetailScreen;
