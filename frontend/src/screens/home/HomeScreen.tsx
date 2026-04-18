import React, { useEffect, useState, useCallback, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  RefreshControl,
  TouchableOpacity,
  FlatList,
  Dimensions,
  Image,
  Animated,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useTranslation } from 'react-i18next';
import { HomeStackParamList } from '../../navigation/types';
import { useTheme } from '../../hooks/useTheme';
import { useNotifications } from '../../hooks/useNotifications';
import { Product } from '../../types/product';
import { Category } from '../../types/category';
import { Brand } from '../../types/brand';
import { Banner } from '../../features/products/productsSlice';
import { productService } from '../../api/services/productService';
import { categoryService } from '../../api/services/categoryService';
import { brandService } from '../../api/services/brandService';
import { bannerService } from '../../api/services/bannerService';
import { formatPrice, formatDiscount } from '../../utils/formatPrice';
import { AppTheme } from '../../theme/lightTheme';

type Props = NativeStackScreenProps<HomeStackParamList, 'Home'>;

const { width: SCREEN_WIDTH } = Dimensions.get('window');

// Must be module-level (not inside component) to keep stable identity across renders
const SkeletonBox = ({ width: w, height: h, style, bgColor }: { width: number | string; height: number; style?: object; bgColor?: string }) => (
  <View style={[{ width: w as any, height: h, backgroundColor: bgColor || '#F1F3F5', borderRadius: 8 }, style]} />
);
const CARD_WIDTH = (SCREEN_WIDTH - 52) / 2;
const BANNER_HEIGHT = 200;

// Category background colors cycling
const CAT_COLORS = ['#E3F2FD', '#FCE4EC', '#E8F5E9', '#FFF8E1', '#F3E5F5', '#E0F7FA', '#FBE9E7', '#EDE7F6'];
const CAT_TEXT_COLORS = ['#1565C0', '#C62828', '#2E7D32', '#F57F17', '#6A1B9A', '#00695C', '#BF360C', '#4527A0'];

const HomeScreen: React.FC<Props> = ({ navigation }) => {
  const { t } = useTranslation();
  const theme = useTheme() as { theme: AppTheme };
  const { colors, typography, spacing, borderRadius, shadows } = theme.theme;
  const { unreadCount, fetchUnreadCount } = useNotifications();

  const [banners, setBanners] = useState<Banner[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [featuredProducts, setFeaturedProducts] = useState<Product[]>([]);
  const [newArrivals, setNewArrivals] = useState<Product[]>([]);
  const [brands, setBrands] = useState<Brand[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [activeBanner, setActiveBanner] = useState(0);

  const [flashSaleEnd] = useState(() => {
    const end = new Date();
    end.setHours(end.getHours() + 6);
    return end;
  });
  const [countdown, setCountdown] = useState({ hours: '06', minutes: '00', seconds: '00' });

  const bannerRef = useRef<FlatList>(null);
  const bannerTimer = useRef<ReturnType<typeof setInterval> | null>(null);

  const fetchAllData = useCallback(async () => {
    try {
      const [bannersRes, categoriesRes, featuredRes, newArrivalsRes, brandsRes] = await Promise.all([
        bannerService.getBanners().catch(() => ({ data: { data: [] } })),
        categoryService.getCategories().catch(() => ({ data: { data: [] } })),
        productService.getFeaturedProducts().catch(() => ({ data: { data: [] } })),
        productService.getNewArrivals().catch(() => ({ data: { data: [] } })),
        brandService.getBrands().catch(() => ({ data: { data: [] } })),
      ]);
      setBanners(bannersRes.data.data ?? []);
      setCategories(categoriesRes.data.data ?? []);
      setFeaturedProducts(featuredRes.data.data ?? []);
      setNewArrivals(newArrivalsRes.data.data ?? []);
      setBrands(brandsRes.data.data ?? []);
    } catch {
      // individual catches above handle errors
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAllData();
    fetchUnreadCount();
  }, [fetchAllData, fetchUnreadCount]);

  // Auto-scroll banners
  useEffect(() => {
    if (banners.length <= 1) return;
    bannerTimer.current = setInterval(() => {
      setActiveBanner((prev) => {
        const next = (prev + 1) % banners.length;
        bannerRef.current?.scrollToIndex({ index: next, animated: true });
        return next;
      });
    }, 3500);
    return () => { if (bannerTimer.current) clearInterval(bannerTimer.current); };
  }, [banners.length]);

  // Countdown timer
  useEffect(() => {
    const interval = setInterval(() => {
      const now = new Date();
      const diff = flashSaleEnd.getTime() - now.getTime();
      if (diff <= 0) {
        setCountdown({ hours: '00', minutes: '00', seconds: '00' });
        return;
      }
      const h = Math.floor(diff / (1000 * 60 * 60));
      const m = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      const s = Math.floor((diff % (1000 * 60)) / 1000);
      setCountdown({
        hours: h.toString().padStart(2, '0'),
        minutes: m.toString().padStart(2, '0'),
        seconds: s.toString().padStart(2, '0'),
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [flashSaleEnd]);

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchAllData();
    await fetchUnreadCount();
    setRefreshing(false);
  };

  const styles = makeStyles(colors, typography, spacing, borderRadius, shadows);

  if (isLoading) {
    const bg = colors.surfaceVariant;
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <SkeletonBox width={140} height={28} bgColor={bg} />
          <SkeletonBox width={36} height={36} style={{ borderRadius: 18 }} bgColor={bg} />
        </View>
        <SkeletonBox width={SCREEN_WIDTH - 32} height={44} style={{ marginHorizontal: 16, marginBottom: 12 }} bgColor={bg} />
        <SkeletonBox width="100%" height={BANNER_HEIGHT} style={{ marginBottom: 16 }} bgColor={bg} />
        <View style={{ flexDirection: 'row', paddingHorizontal: 16, gap: 12, marginBottom: 24 }}>
          {[1, 2, 3, 4, 5].map((i) => <SkeletonBox key={i} width={64} height={84} style={{ borderRadius: 12 }} bgColor={bg} />)}
        </View>
        <View style={{ flexDirection: 'row', paddingHorizontal: 16, gap: 12 }}>
          {[1, 2].map((i) => <SkeletonBox key={i} width={CARD_WIDTH} height={240} style={{ borderRadius: 16 }} bgColor={bg} />)}
        </View>
      </View>
    );
  }

  // ── Product Card (Grid) ──────────────────────────────────────────────────
  const renderProductCard = (product: Product) => {
    const hasSale = !!product.sale_price;
    const rating = typeof product.average_rating === 'string' ? parseFloat(product.average_rating) : (product.average_rating ?? 0);
    return (
      <TouchableOpacity
        key={product.id}
        style={styles.productCard}
        onPress={() => navigation.navigate('ProductDetail', { slug: product.slug })}
        activeOpacity={0.85}
      >
        <View style={styles.productImageWrap}>
          {product.images?.[0] ? (
            <Image source={{ uri: product.images[0].image_url }} style={styles.productImage} resizeMode="cover" />
          ) : (
            <View style={styles.productImagePlaceholder}><Text style={{ fontSize: 36 }}>📱</Text></View>
          )}
          {/* Badges */}
          <View style={styles.badgesRow}>
            {product.is_new && <View style={[styles.badge, { backgroundColor: colors.success }]}><Text style={styles.badgeText}>NEW</Text></View>}
            {hasSale && <View style={[styles.badge, { backgroundColor: colors.error }]}><Text style={styles.badgeText}>{formatDiscount(product.price, product.sale_price!)}</Text></View>}
            {product.is_featured && !product.is_new && !hasSale && <View style={[styles.badge, { backgroundColor: colors.secondary }]}><Text style={styles.badgeText}>HOT</Text></View>}
          </View>
        </View>
        <View style={styles.productInfo}>
          <Text style={styles.productBrand} numberOfLines={1}>{product.brand_name}</Text>
          <Text style={styles.productName} numberOfLines={2}>{product.name}</Text>
          <View style={styles.priceRow}>
            <Text style={styles.productPrice}>{formatPrice(hasSale ? product.sale_price! : product.price)}</Text>
            {hasSale && <Text style={styles.productOriginalPrice}>{formatPrice(product.price)}</Text>}
          </View>
          <View style={styles.ratingRow}>
            <Text style={styles.ratingStar}>⭐</Text>
            <Text style={styles.ratingValue}>{rating.toFixed(1)}</Text>
            <Text style={styles.reviewCount}>({product.review_count})</Text>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  const saleProducts = featuredProducts.filter((p) => p.sale_price);

  return (
    <View style={styles.container}>
      {/* ── Header ─────────────────────────────────────────────────────── */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <View style={styles.logoBox}>
            <Text style={styles.logoText}>KLP</Text>
          </View>
          <View>
            <Text style={styles.headerBrand}>KLP Computer</Text>
            <Text style={styles.headerTagline}>Your Tech Partner 🇰🇭</Text>
          </View>
        </View>
        <TouchableOpacity style={styles.notifBtn} onPress={() => navigation.navigate('Notification')}>
          <Text style={{ fontSize: 22 }}>🔔</Text>
          {unreadCount > 0 && (
            <View style={styles.notifBadge}>
              <Text style={styles.notifBadgeText}>{unreadCount > 99 ? '99+' : unreadCount}</Text>
            </View>
          )}
        </TouchableOpacity>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[colors.primary]} tintColor={colors.primary} />}
      >
        {/* ── Search Bar ───────────────────────────────────────────────── */}
        <TouchableOpacity style={styles.searchBar} onPress={() => navigation.navigate('Search')} activeOpacity={0.85}>
          <Text style={styles.searchIcon}>🔍</Text>
          <Text style={styles.searchPlaceholder}>Search phones, laptops, tablets...</Text>
          <View style={styles.searchFilterBtn}><Text style={{ fontSize: 14 }}>⚙️</Text></View>
        </TouchableOpacity>

        {/* ── Banner Slider ─────────────────────────────────────────────── */}
        {banners.length > 0 && (
          <View style={styles.bannerSection}>
            <FlatList
              ref={bannerRef}
              data={banners}
              horizontal
              pagingEnabled
              showsHorizontalScrollIndicator={false}
              keyExtractor={(item) => item.id}
              getItemLayout={(_data, index) => ({ length: SCREEN_WIDTH, offset: SCREEN_WIDTH * index, index })}
              onScrollToIndexFailed={() => {}}
              onMomentumScrollEnd={(e) => {
                const idx = Math.round(e.nativeEvent.contentOffset.x / SCREEN_WIDTH);
                setActiveBanner(idx);
              }}
              renderItem={({ item }) => (
                <View style={styles.bannerItem}>
                  <Image source={{ uri: item.image }} style={styles.bannerImage} resizeMode="cover" />
                  <View style={styles.bannerOverlay}>
                    <Text style={styles.bannerTitle} numberOfLines={1}>{item.title}</Text>
                    {(item as any).subtitle && (
                      <Text style={styles.bannerSubtitle} numberOfLines={1}>{(item as any).subtitle}</Text>
                    )}
                    <View style={styles.bannerCTA}>
                      <Text style={styles.bannerCTAText}>Shop Now →</Text>
                    </View>
                  </View>
                </View>
              )}
            />
            {/* Dots */}
            {banners.length > 1 && (
              <View style={styles.dotsRow}>
                {banners.map((_, i) => (
                  <View key={i} style={[styles.dot, i === activeBanner ? styles.dotActive : null]} />
                ))}
              </View>
            )}
          </View>
        )}

        {/* ── Promo Chips ───────────────────────────────────────────────── */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.promoChipsRow}>
          {[
            { icon: '🚚', label: 'Free Delivery', sub: 'Orders $30+' },
            { icon: '🔒', label: 'Secure Payment', sub: '100% protected' },
            { icon: '↩️', label: 'Easy Return', sub: '30-day policy' },
            { icon: '🎁', label: 'Gift Cards', sub: 'Available now' },
          ].map((chip, i) => (
            <View key={i} style={styles.promoChip}>
              <Text style={styles.promoChipIcon}>{chip.icon}</Text>
              <View>
                <Text style={styles.promoChipLabel}>{chip.label}</Text>
                <Text style={styles.promoChipSub}>{chip.sub}</Text>
              </View>
            </View>
          ))}
        </ScrollView>

        {/* ── Categories ────────────────────────────────────────────────── */}
        {categories.length > 0 && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Categories</Text>
              <TouchableOpacity onPress={() => navigation.getParent()?.navigate('ShopTab', { screen: 'CategoryList' })}>
                <Text style={styles.seeAll}>See All</Text>
              </TouchableOpacity>
            </View>
            <FlatList
              data={categories.slice(0, 8)}
              horizontal
              showsHorizontalScrollIndicator={false}
              keyExtractor={(item) => item.id}
              contentContainerStyle={styles.catList}
              renderItem={({ item, index }) => (
                <TouchableOpacity
                  style={styles.catItem}
                  onPress={() => navigation.getParent()?.navigate('ShopTab', {
                    screen: 'Category',
                    params: { id: Number(item.id), name: item.name },
                  })}
                  activeOpacity={0.8}
                >
                  <View style={[styles.catIconWrap, { backgroundColor: CAT_COLORS[index % CAT_COLORS.length] }]}>
                    <Text style={{ fontSize: 26 }}>{item.icon || '📦'}</Text>
                  </View>
                  <Text style={[styles.catName, { color: CAT_TEXT_COLORS[index % CAT_TEXT_COLORS.length] }]} numberOfLines={1}>{item.name}</Text>
                </TouchableOpacity>
              )}
            />
          </View>
        )}

        {/* ── Flash Sale ────────────────────────────────────────────────── */}
        {saleProducts.length > 0 && (
          <View style={styles.flashSection}>
            <View style={styles.flashHeader}>
              <View style={styles.flashTitleRow}>
                <Text style={styles.flashIcon}>⚡</Text>
                <Text style={styles.flashTitle}>Flash Sale</Text>
              </View>
              <View style={styles.countdownRow}>
                <Text style={styles.countdownLabel}>Ends in  </Text>
                {[countdown.hours, countdown.minutes, countdown.seconds].map((val, i) => (
                  <React.Fragment key={i}>
                    <View style={styles.countdownBox}><Text style={styles.countdownNum}>{val}</Text></View>
                    {i < 2 && <Text style={styles.countdownColon}>:</Text>}
                  </React.Fragment>
                ))}
              </View>
            </View>
            <FlatList
              data={saleProducts}
              horizontal
              showsHorizontalScrollIndicator={false}
              keyExtractor={(item) => item.id}
              contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 4 }}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={styles.flashCard}
                  onPress={() => navigation.navigate('ProductDetail', { slug: item.slug })}
                  activeOpacity={0.85}
                >
                  <View style={styles.flashImageWrap}>
                    {item.images?.[0] ? (
                      <Image source={{ uri: item.images[0].image_url }} style={styles.flashImage} resizeMode="cover" />
                    ) : (
                      <View style={[styles.flashImageWrap, { backgroundColor: colors.surfaceVariant, justifyContent: 'center', alignItems: 'center' }]}><Text style={{ fontSize: 28 }}>📱</Text></View>
                    )}
                    <View style={[styles.badge, styles.flashSaleBadge, { backgroundColor: colors.error }]}>
                      <Text style={styles.badgeText}>{formatDiscount(item.price, item.sale_price!)}</Text>
                    </View>
                  </View>
                  <Text style={styles.flashProductName} numberOfLines={2}>{item.name}</Text>
                  <Text style={styles.flashSalePrice}>{formatPrice(item.sale_price!)}</Text>
                  <Text style={styles.flashOriginalPrice}>{formatPrice(item.price)}</Text>
                </TouchableOpacity>
              )}
            />
          </View>
        )}

        {/* ── Featured Products ─────────────────────────────────────────── */}
        {featuredProducts.length > 0 && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <View style={styles.sectionTitleRow}>
                <Text style={styles.sectionTitleDot} />
                <Text style={styles.sectionTitle}>Featured Products</Text>
              </View>
              <TouchableOpacity onPress={() => navigation.getParent()?.navigate('ShopTab', { screen: 'ProductList', params: { title: 'Featured' } })}>
                <Text style={styles.seeAll}>See All</Text>
              </TouchableOpacity>
            </View>
            <View style={styles.productGrid}>
              {featuredProducts.slice(0, 6).map(renderProductCard)}
            </View>
          </View>
        )}

        {/* ── Special Offer Strip ───────────────────────────────────────── */}
        <TouchableOpacity style={styles.offerStrip} activeOpacity={0.9}>
          <View style={styles.offerLeft}>
            <Text style={styles.offerTitle}>Special Offer 🎉</Text>
            <Text style={styles.offerSub}>New users get 10% off first order</Text>
          </View>
          <View style={styles.offerBtn}><Text style={styles.offerBtnText}>Claim</Text></View>
        </TouchableOpacity>

        {/* ── New Arrivals ──────────────────────────────────────────────── */}
        {newArrivals.length > 0 && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <View style={styles.sectionTitleRow}>
                <Text style={styles.sectionTitleDot} />
                <Text style={styles.sectionTitle}>New Arrivals</Text>
              </View>
              <TouchableOpacity onPress={() => navigation.getParent()?.navigate('ShopTab', { screen: 'ProductList', params: { title: 'New Arrivals' } })}>
                <Text style={styles.seeAll}>See All</Text>
              </TouchableOpacity>
            </View>
            <FlatList
              data={newArrivals}
              horizontal
              showsHorizontalScrollIndicator={false}
              keyExtractor={(item) => item.id}
              contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 4 }}
              renderItem={({ item }) => {
                const hasSale = !!item.sale_price;
                return (
                  <TouchableOpacity
                    style={styles.newArrivalCard}
                    onPress={() => navigation.navigate('ProductDetail', { slug: item.slug })}
                    activeOpacity={0.85}
                  >
                    <View style={styles.newArrivalImageWrap}>
                      {item.images?.[0] ? (
                        <Image source={{ uri: item.images[0].image_url }} style={styles.newArrivalImage} resizeMode="cover" />
                      ) : (
                        <View style={[styles.newArrivalImageWrap, { justifyContent: 'center', alignItems: 'center' }]}><Text style={{ fontSize: 28 }}>💻</Text></View>
                      )}
                      <View style={[styles.badge, { position: 'absolute', top: 6, left: 6, backgroundColor: colors.success }]}>
                        <Text style={styles.badgeText}>NEW</Text>
                      </View>
                    </View>
                    <Text style={styles.newArrivalName} numberOfLines={2}>{item.name}</Text>
                    <Text style={styles.newArrivalPrice}>{formatPrice(hasSale ? item.sale_price! : item.price)}</Text>
                  </TouchableOpacity>
                );
              }}
            />
          </View>
        )}

        {/* ── Brands ────────────────────────────────────────────────────── */}
        {brands.length > 0 && (
          <View style={[styles.section, { marginBottom: 32 }]}>
            <View style={styles.sectionHeader}>
              <View style={styles.sectionTitleRow}>
                <Text style={styles.sectionTitleDot} />
                <Text style={styles.sectionTitle}>Top Brands</Text>
              </View>
            </View>
            <View style={styles.brandsGrid}>
              {brands.map((item) => (
                <TouchableOpacity
                  key={item.id}
                  style={styles.brandChip}
                  onPress={() => navigation.getParent()?.navigate('ShopTab', {
                    screen: 'Brand',
                    params: { id: Number(item.id), name: item.name },
                  })}
                  activeOpacity={0.8}
                >
                  {item.logo ? (
                    <Image source={{ uri: item.logo }} style={styles.brandLogo} resizeMode="contain" />
                  ) : (
                    <View style={styles.brandInitialBox}>
                      <Text style={[styles.brandInitial, { color: colors.primary }]}>{item.name.charAt(0)}</Text>
                    </View>
                  )}
                  <Text style={styles.brandChipName}>{item.name}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        )}
      </ScrollView>
    </View>
  );
};

const makeStyles = (
  colors: AppTheme['colors'],
  typography: AppTheme['typography'],
  spacing: AppTheme['spacing'],
  borderRadius: AppTheme['borderRadius'],
  shadows: AppTheme['shadows'],
) =>
  StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },

    // ── Header ─────────────────────────────────────────────────────────────
    header: {
      flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
      paddingHorizontal: 16, paddingVertical: 10, backgroundColor: colors.surface,
      borderBottomWidth: 1, borderBottomColor: colors.border,
    },
    headerLeft: { flexDirection: 'row', alignItems: 'center', gap: 10 },
    logoBox: {
      width: 38, height: 38, borderRadius: 10, backgroundColor: colors.primary,
      justifyContent: 'center', alignItems: 'center',
    },
    logoText: { fontFamily: typography.fontFamily.bold, fontSize: 13, color: '#fff' },
    headerBrand: { fontFamily: typography.fontFamily.bold, fontSize: 16, color: colors.text },
    headerTagline: { fontFamily: typography.fontFamily.regular, fontSize: 11, color: colors.textMuted },
    notifBtn: { width: 42, height: 42, justifyContent: 'center', alignItems: 'center' },
    notifBadge: {
      position: 'absolute', top: 4, right: 4, backgroundColor: colors.error,
      borderRadius: 10, minWidth: 18, height: 18, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 3,
    },
    notifBadgeText: { fontFamily: typography.fontFamily.bold, fontSize: 10, color: '#fff' },

    // ── Search ─────────────────────────────────────────────────────────────
    searchBar: {
      flexDirection: 'row', alignItems: 'center', backgroundColor: colors.surface,
      borderRadius: 12, marginHorizontal: 16, marginVertical: 10, paddingHorizontal: 14,
      height: 46, borderWidth: 1, borderColor: colors.border, ...shadows.sm,
    },
    searchIcon: { fontSize: 16, marginRight: 8 },
    searchPlaceholder: { flex: 1, fontFamily: typography.fontFamily.regular, fontSize: 14, color: colors.textMuted },
    searchFilterBtn: {
      width: 32, height: 32, backgroundColor: colors.surfaceVariant, borderRadius: 8,
      justifyContent: 'center', alignItems: 'center',
    },

    // ── Banner ─────────────────────────────────────────────────────────────
    bannerSection: { marginBottom: 16 },
    bannerItem: { width: SCREEN_WIDTH, height: BANNER_HEIGHT, position: 'relative' },
    bannerImage: { width: '100%', height: '100%' },
    bannerOverlay: {
      position: 'absolute', bottom: 0, left: 0, right: 0,
      backgroundColor: 'rgba(0,0,0,0.52)', paddingHorizontal: 20, paddingVertical: 14,
    },
    bannerTitle: { fontFamily: typography.fontFamily.bold, fontSize: 18, color: '#fff', marginBottom: 2 },
    bannerSubtitle: { fontFamily: typography.fontFamily.regular, fontSize: 13, color: 'rgba(255,255,255,0.85)', marginBottom: 8 },
    bannerCTA: { backgroundColor: colors.primary, alignSelf: 'flex-start', borderRadius: 20, paddingHorizontal: 16, paddingVertical: 5 },
    bannerCTAText: { fontFamily: typography.fontFamily.semiBold, fontSize: 13, color: '#fff' },
    dotsRow: { flexDirection: 'row', justifyContent: 'center', marginTop: 8, gap: 6 },
    dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: colors.border },
    dotActive: { width: 20, backgroundColor: colors.primary },

    // ── Promo chips ────────────────────────────────────────────────────────
    promoChipsRow: { paddingHorizontal: 16, paddingBottom: 8, gap: 8 },
    promoChip: {
      flexDirection: 'row', alignItems: 'center', gap: 8,
      backgroundColor: colors.surface, borderRadius: 12, paddingHorizontal: 12, paddingVertical: 8,
      borderWidth: 1, borderColor: colors.border, ...shadows.sm,
    },
    promoChipIcon: { fontSize: 22 },
    promoChipLabel: { fontFamily: typography.fontFamily.semiBold, fontSize: 12, color: colors.text },
    promoChipSub: { fontFamily: typography.fontFamily.regular, fontSize: 10, color: colors.textMuted },

    // ── Section ────────────────────────────────────────────────────────────
    section: { marginBottom: 20 },
    sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 16, marginBottom: 12 },
    sectionTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
    sectionTitleDot: { width: 4, height: 18, borderRadius: 2, backgroundColor: colors.primary },
    sectionTitle: { fontFamily: typography.fontFamily.bold, fontSize: 17, color: colors.text },
    seeAll: { fontFamily: typography.fontFamily.semiBold, fontSize: 13, color: colors.primary },

    // ── Categories ─────────────────────────────────────────────────────────
    catList: { paddingHorizontal: 16 },
    catItem: { alignItems: 'center', marginRight: 14, width: 70 },
    catIconWrap: { width: 58, height: 58, borderRadius: 16, justifyContent: 'center', alignItems: 'center', marginBottom: 6 },
    catName: { fontFamily: typography.fontFamily.semiBold, fontSize: 11, textAlign: 'center' },

    // ── Flash Sale ─────────────────────────────────────────────────────────
    flashSection: { backgroundColor: '#FFF5F5', marginBottom: 20, paddingVertical: 16 },
    flashHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 16, marginBottom: 12 },
    flashTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
    flashIcon: { fontSize: 20 },
    flashTitle: { fontFamily: typography.fontFamily.bold, fontSize: 18, color: colors.error },
    countdownRow: { flexDirection: 'row', alignItems: 'center' },
    countdownLabel: { fontFamily: typography.fontFamily.regular, fontSize: 12, color: colors.textSecondary },
    countdownBox: {
      backgroundColor: colors.error, borderRadius: 6, paddingHorizontal: 7, paddingVertical: 3,
      minWidth: 30, alignItems: 'center',
    },
    countdownNum: { fontFamily: typography.fontFamily.bold, fontSize: 14, color: '#fff' },
    countdownColon: { fontFamily: typography.fontFamily.bold, fontSize: 14, color: colors.error, marginHorizontal: 3 },
    flashCard: {
      width: 130, marginRight: 12, backgroundColor: colors.surface, borderRadius: 14, padding: 10, ...shadows.sm,
    },
    flashImageWrap: { width: '100%', height: 110, borderRadius: 10, overflow: 'hidden', marginBottom: 8, position: 'relative' },
    flashImage: { width: '100%', height: '100%' },
    flashSaleBadge: { position: 'absolute', top: 6, right: 6 },
    flashProductName: { fontFamily: typography.fontFamily.medium, fontSize: 11, color: colors.text, marginBottom: 4, height: 30 },
    flashSalePrice: { fontFamily: typography.fontFamily.bold, fontSize: 14, color: colors.error },
    flashOriginalPrice: { fontFamily: typography.fontFamily.regular, fontSize: 11, color: colors.textMuted, textDecorationLine: 'line-through' },

    // ── Product Card (Grid) ────────────────────────────────────────────────
    productGrid: { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: 16, gap: 12 },
    productCard: {
      width: CARD_WIDTH, backgroundColor: colors.surface, borderRadius: 16, overflow: 'hidden', ...shadows.md,
    },
    productImageWrap: { width: '100%', height: 160, position: 'relative' },
    productImage: { width: '100%', height: '100%' },
    productImagePlaceholder: { flex: 1, backgroundColor: colors.surfaceVariant, justifyContent: 'center', alignItems: 'center' },
    badgesRow: { position: 'absolute', top: 8, left: 8, flexDirection: 'column', gap: 4 },
    badge: { borderRadius: 6, paddingHorizontal: 6, paddingVertical: 2, alignSelf: 'flex-start' },
    badgeText: { fontFamily: typography.fontFamily.bold, fontSize: 10, color: '#fff' },
    productInfo: { padding: 10 },
    productBrand: { fontFamily: typography.fontFamily.regular, fontSize: 11, color: colors.textMuted, marginBottom: 2 },
    productName: { fontFamily: typography.fontFamily.semiBold, fontSize: 13, color: colors.text, marginBottom: 6, height: 38 },
    priceRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 4 },
    productPrice: { fontFamily: typography.fontFamily.bold, fontSize: 15, color: colors.primary },
    productOriginalPrice: { fontFamily: typography.fontFamily.regular, fontSize: 11, color: colors.textMuted, textDecorationLine: 'line-through' },
    ratingRow: { flexDirection: 'row', alignItems: 'center', gap: 2 },
    ratingStar: { fontSize: 11 },
    ratingValue: { fontFamily: typography.fontFamily.semiBold, fontSize: 12, color: colors.rating },
    reviewCount: { fontFamily: typography.fontFamily.regular, fontSize: 11, color: colors.textMuted },

    // ── Offer Strip ────────────────────────────────────────────────────────
    offerStrip: {
      flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
      backgroundColor: colors.primary, marginHorizontal: 16, marginBottom: 20, borderRadius: 16, padding: 16,
    },
    offerLeft: { flex: 1 },
    offerTitle: { fontFamily: typography.fontFamily.bold, fontSize: 15, color: '#fff', marginBottom: 2 },
    offerSub: { fontFamily: typography.fontFamily.regular, fontSize: 12, color: 'rgba(255,255,255,0.85)' },
    offerBtn: {
      backgroundColor: '#fff', borderRadius: 20, paddingHorizontal: 16, paddingVertical: 8, marginLeft: 12,
    },
    offerBtnText: { fontFamily: typography.fontFamily.bold, fontSize: 13, color: colors.primary },

    // ── New Arrivals ───────────────────────────────────────────────────────
    newArrivalCard: { width: 150, marginRight: 12, backgroundColor: colors.surface, borderRadius: 14, padding: 10, ...shadows.sm },
    newArrivalImageWrap: { width: '100%', height: 130, borderRadius: 10, overflow: 'hidden', marginBottom: 8, position: 'relative' },
    newArrivalImage: { width: '100%', height: '100%' },
    newArrivalName: { fontFamily: typography.fontFamily.semiBold, fontSize: 12, color: colors.text, marginBottom: 4, height: 36 },
    newArrivalPrice: { fontFamily: typography.fontFamily.bold, fontSize: 14, color: colors.primary },

    // ── Brands ─────────────────────────────────────────────────────────────
    brandsGrid: { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: 16, gap: 10 },
    brandChip: {
      flexDirection: 'row', alignItems: 'center', gap: 8,
      backgroundColor: colors.surface, borderRadius: 24, paddingHorizontal: 14, paddingVertical: 8,
      borderWidth: 1, borderColor: colors.border, ...shadows.sm,
    },
    brandLogo: { width: 28, height: 28, borderRadius: 14 },
    brandInitialBox: { width: 28, height: 28, borderRadius: 14, backgroundColor: colors.surfaceVariant, justifyContent: 'center', alignItems: 'center' },
    brandInitial: { fontFamily: typography.fontFamily.bold, fontSize: 14 },
    brandChipName: { fontFamily: typography.fontFamily.semiBold, fontSize: 13, color: colors.text },
  });

export default HomeScreen;
