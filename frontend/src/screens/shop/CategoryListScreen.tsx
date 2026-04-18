import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  Dimensions,
  RefreshControl,
  Animated,
  Platform,
  StatusBar,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { ShopStackParamList } from '../../navigation/types';
import { useTheme } from '../../hooks/useTheme';
import { Category } from '../../types/category';
import { Brand } from '../../types/brand';
import { Product } from '../../types/product';
import { categoryService } from '../../api/services/categoryService';
import { brandService } from '../../api/services/brandService';
import { productService } from '../../api/services/productService';
import { formatPrice, formatDiscount } from '../../utils/formatPrice';
import { AppTheme } from '../../theme/lightTheme';

type Props = NativeStackScreenProps<ShopStackParamList, 'CategoryList'>;

const { width: SW } = Dimensions.get('window');

const CAT_META: Record<string, { icon: string; color: string; light: string }> = {
  'mobile phones': { icon: '📱', color: '#1A73E8', light: '#E8F0FE' },
  phones:          { icon: '📱', color: '#1A73E8', light: '#E8F0FE' },
  laptops:         { icon: '💻', color: '#7B1FA2', light: '#F3E5F5' },
  laptop:          { icon: '💻', color: '#7B1FA2', light: '#F3E5F5' },
  desktops:        { icon: '🖥️', color: '#0097A7', light: '#E0F7FA' },
  desktop:         { icon: '🖥️', color: '#0097A7', light: '#E0F7FA' },
  tablets:         { icon: '📟', color: '#388E3C', light: '#E8F5E9' },
  tablet:          { icon: '📟', color: '#388E3C', light: '#E8F5E9' },
  accessories:     { icon: '🎧', color: '#E64A19', light: '#FBE9E7' },
  parts:           { icon: '⚙️', color: '#455A64', light: '#ECEFF1' },
  monitors:        { icon: '🖥️', color: '#0097A7', light: '#E0F7FA' },
  storage:         { icon: '💾', color: '#FBC02D', light: '#FFFDE7' },
  cameras:         { icon: '📷', color: '#C62828', light: '#FFEBEE' },
  gaming:          { icon: '🎮', color: '#4A148C', light: '#EDE7F6' },
  printers:        { icon: '🖨️', color: '#1565C0', light: '#E3F2FD' },
  networking:      { icon: '📡', color: '#00838F', light: '#E0F7FA' },
  audio:           { icon: '🔊', color: '#AD1457', light: '#FCE4EC' },
  wearables:       { icon: '⌚', color: '#2E7D32', light: '#E8F5E9' },
};

const getCatMeta = (name: string) => {
  const key = name.toLowerCase();
  for (const k of Object.keys(CAT_META)) {
    if (key.includes(k)) return CAT_META[k];
  }
  return { icon: '📦', color: '#546E7A', light: '#ECEFF1' };
};

const Skeleton: React.FC<{ w: number | string; h: number; r?: number }> = ({ w, h, r = 8 }) => {
  const anim = useRef(new Animated.Value(0.4)).current;
  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(anim, { toValue: 1, duration: 600, useNativeDriver: true }),
        Animated.timing(anim, { toValue: 0.4, duration: 600, useNativeDriver: true }),
      ]),
    ).start();
  }, []);
  return <Animated.View style={{ width: w as any, height: h, borderRadius: r, backgroundColor: '#E0E0E0', opacity: anim }} />;
};

const SectionHeader: React.FC<{
  title: string;
  onPress?: () => void;
  colors: AppTheme['colors'];
  typography: AppTheme['typography'];
}> = ({ title, onPress, colors, typography }) => (
  <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 16, marginBottom: 14 }}>
    <Text style={{ fontFamily: typography.fontFamily.bold, fontSize: typography.fontSize.md, color: colors.text }}>{title}</Text>
    {onPress && (
      <TouchableOpacity onPress={onPress} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
        <Text style={{ fontFamily: typography.fontFamily.semiBold, fontSize: typography.fontSize.sm, color: colors.primary }}>See all '</Text>
      </TouchableOpacity>
    )}
  </View>
);

const CategoryListScreen: React.FC<Props> = ({ navigation }) => {
  const theme = useTheme() as { theme: AppTheme };
  const { colors, typography, spacing, borderRadius } = theme.theme;

  const [categories, setCategories] = useState<Category[]>([]);
  const [brands, setBrands] = useState<Brand[]>([]);
  const [deals, setDeals] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const loadData = useCallback(async () => {
    try {
      const [catRes, brandRes, featRes] = await Promise.allSettled([
        categoryService.getCategories(),
        brandService.getBrands(),
        productService.getFeaturedProducts(),
      ]);
      if (catRes.status === 'fulfilled') setCategories(catRes.value.data.data || []);
      if (brandRes.status === 'fulfilled') setBrands(brandRes.value.data.data || []);
      if (featRes.status === 'fulfilled') setDeals(featRes.value.data.data || []);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, []);

  useEffect(() => { loadData(); }, [loadData]);
  const onRefresh = () => { setIsRefreshing(true); loadData(); };

  const styles = makeStyles(colors, typography, spacing, borderRadius);

  const getPrimaryImg = (p: Product) => {
    const img = p.images?.find((i) => i.is_primary) ?? p.images?.[0];
    return img?.image_url ?? null;
  };

  if (isLoading) {
    return (
      <View style={styles.root}>
        <View style={styles.header}>
          <Skeleton w={100} h={24} r={6} />
          <Skeleton w={38} h={38} r={19} />
        </View>
        <View style={{ paddingHorizontal: 16, marginTop: 12, marginBottom: 2 }}>
          <Skeleton w="100%" h={44} r={22} />
        </View>
        <View style={{ flexDirection: 'row', gap: 10, paddingHorizontal: 12, marginTop: 16, marginBottom: 12 }}>
          {[...Array(4)].map((_, i) => <Skeleton key={i} w={(SW - 44) / 2} h={110} r={14} />)}
        </View>
        <View style={{ flexDirection: 'row', gap: 10, paddingHorizontal: 16 }}>
          {[...Array(3)].map((_, i) => <Skeleton key={i} w={145} h={200} r={14} />)}
        </View>
      </View>
    );
  }

  const renderCategoryGrid = () => {
    const items = categories.slice(0, 8);
    if (items.length === 0) return null;
    return (
      <View style={[styles.section, { paddingTop: 20 }]}>
        <SectionHeader title="Shop by Category" colors={colors} typography={typography} />
        <View style={styles.catGrid}>
          {items.map((cat, idx) => {
            const meta = getCatMeta(cat.name);
            const isLarge = idx === 0;
            return (
              <TouchableOpacity
                key={cat.id}
                activeOpacity={0.82}
                onPress={() => navigation.navigate('Category', { id: Number(cat.id), name: cat.name })}
                style={[
                  styles.catGridCard,
                  isLarge && styles.catGridCardLarge,
                  { backgroundColor: meta.light },
                ]}
              >
                {cat.image
                  ? <Image source={{ uri: cat.image }} style={styles.catGridImg} resizeMode="cover" />
                  : <Text style={[styles.catGridEmoji, isLarge && styles.catGridEmojiLarge]}>{meta.icon}</Text>
                }
                <View style={[styles.catGridBadge, { backgroundColor: meta.color }]}>
                  <Text style={styles.catGridBadgeText} numberOfLines={1}>{cat.name}</Text>
                </View>
                {cat.product_count !== undefined && (
                  <Text style={[styles.catGridCount, { color: meta.color }]}>{cat.product_count} items</Text>
                )}
              </TouchableOpacity>
            );
          })}
        </View>
        {categories.length > 8 && (
          <TouchableOpacity style={[styles.viewAllBtn, { borderColor: colors.primary }]} activeOpacity={0.8}>
            <Text style={[styles.viewAllText, { color: colors.primary }]}>View All {categories.length} Categories</Text>
          </TouchableOpacity>
        )}
      </View>
    );
  };

  const renderDeals = () => {
    if (deals.length === 0) return null;
    return (
      <View style={styles.section}>
        <SectionHeader
          title="⚡ Hot Deals"
          colors={colors}
          typography={typography}
          onPress={() => navigation.navigate('ProductList', { title: 'Hot Deals' })}
        />
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.dealScroll}>
          {deals.slice(0, 10).map((p) => {
            const img = getPrimaryImg(p);
            const price = p.sale_price ?? p.price;
            const hasDisc = !!p.sale_price && p.sale_price < p.price;
            return (
              <TouchableOpacity
                key={p.id}
                style={styles.dealCard}
                activeOpacity={0.85}
                onPress={() => navigation.navigate('ProductDetail', { slug: p.slug })}
              >
                <View style={styles.dealImgWrap}>
                  {img
                    ? <Image source={{ uri: img }} style={styles.dealImg} resizeMode="cover" />
                    : <View style={styles.dealImgPlaceholder}><Text style={{ fontSize: 28 }}>🖥️</Text></View>
                  }
                  {hasDisc && (
                    <View style={styles.dealBadge}>
                      <Text style={styles.dealBadgeText}>{formatDiscount(p.price, p.sale_price!)}</Text>
                    </View>
                  )}
                </View>
                <View style={styles.dealInfo}>
                  <Text style={styles.dealName} numberOfLines={2}>{p.name}</Text>
                  {p.brand_name && <Text style={styles.dealBrand}>{p.brand_name}</Text>}
                  <Text style={styles.dealPrice}>{formatPrice(price)}</Text>
                  {hasDisc && <Text style={styles.dealOrigPrice}>{formatPrice(p.price)}</Text>}
                  {p.average_rating > 0 && (
                    <View style={styles.dealRating}>
                      <Text style={{ fontSize: 10, color: colors.rating }}>★</Text>
                      <Text style={styles.dealRatingText}>{Number(p.average_rating).toFixed(1)}</Text>
                    </View>
                  )}
                </View>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>
    );
  };

  const renderBrands = () => {
    if (brands.length === 0) return null;
    const bgSet = ['#E8F0FE','#FFF3E0','#E8F5E9','#FCE4EC','#E3F2FD','#F3E5F5'];
    const fgSet = ['#1A73E8','#E65100','#2E7D32','#C62828','#0D47A1','#4A148C'];
    return (
      <View style={styles.section}>
        <SectionHeader
          title="Top Brands"
          colors={colors}
          typography={typography}
          onPress={() => navigation.navigate('BrandList')}
        />
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.brandScroll}>
          {brands.map((b, idx) => {
            const bg = bgSet[idx % bgSet.length];
            const fg = fgSet[idx % fgSet.length];
            return (
              <TouchableOpacity
                key={b.id}
                style={[styles.brandPill, { backgroundColor: bg }]}
                activeOpacity={0.8}
                onPress={() => navigation.navigate('Brand', { id: Number(b.id), name: b.name })}
              >
                {b.logo
                  ? <Image source={{ uri: b.logo }} style={styles.brandLogo} resizeMode="contain" />
                  : (
                    <View style={[styles.brandInitialWrap, { backgroundColor: fg }]}>
                      <Text style={styles.brandInitial}>{b.name.charAt(0).toUpperCase()}</Text>
                    </View>
                  )
                }
                <Text style={[styles.brandName, { color: fg }]} numberOfLines={1}>{b.name}</Text>
                {b.product_count !== undefined && (
                  <Text style={styles.brandCount}>{b.product_count} items</Text>
                )}
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>
    );
  };

  const renderBrowseList = () => {
    if (categories.length === 0) return null;
    return (
      <View style={styles.section}>
        <SectionHeader title="Browse All" colors={colors} typography={typography} />
        {categories.map((cat, idx) => {
          const meta = getCatMeta(cat.name);
          return (
            <TouchableOpacity
              key={cat.id}
              style={[
                styles.browseRow,
                idx < categories.length - 1 && { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.border },
              ]}
              activeOpacity={0.75}
              onPress={() => navigation.navigate('Category', { id: Number(cat.id), name: cat.name })}
            >
              <View style={[styles.browseIconWrap, { backgroundColor: meta.light }]}>
                {cat.image
                  ? <Image source={{ uri: cat.image }} style={{ width: 28, height: 28, borderRadius: 14 }} resizeMode="cover" />
                  : <Text style={{ fontSize: 20 }}>{meta.icon}</Text>
                }
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.browseName}>{cat.name}</Text>
                {cat.product_count !== undefined && (
                  <Text style={styles.browseCount}>{cat.product_count} products</Text>
                )}
              </View>
              <View style={[styles.browseChevronWrap, { backgroundColor: meta.light }]}>
                <Text style={[styles.browseChevron, { color: meta.color }]}>›</Text>
              </View>
            </TouchableOpacity>
          );
        })}
      </View>
    );
  };

  const renderPromoBadges = () => (
    <View style={styles.promoBadges}>
      {[
        { icon: '🚚', label: 'Free Shipping', sub: 'over $50' },
        { icon: '🔄', label: '30-Day Returns', sub: 'Easy policy' },
        { icon: '🔒', label: 'Secure Pay', sub: '100% safe' },
        { icon: '💬', label: '24/7 Support', sub: 'Always here' },
      ].map((b, i) => (
        <View key={i} style={styles.promoBadge}>
          <View style={styles.promoBadgeIcon}>
            <Text style={{ fontSize: 20 }}>{b.icon}</Text>
          </View>
          <Text style={styles.promoBadgeLabel}>{b.label}</Text>
          <Text style={styles.promoBadgeSub}>{b.sub}</Text>
        </View>
      ))}
    </View>
  );

  return (
    <View style={styles.root}>
      <StatusBar barStyle="dark-content" backgroundColor={colors.surface} />

      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>Shop</Text>
          <Text style={styles.headerSub}>Discover the best tech</Text>
        </View>
        <TouchableOpacity
          style={styles.headerBtn}
          onPress={() => navigation.navigate('BrandList')}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        >
          <Text style={{ fontSize: 18 }}>🏷️</Text>
        </TouchableOpacity>
      </View>

      <TouchableOpacity
        style={styles.searchTap}
        activeOpacity={0.8}
        onPress={() => {
          try { (navigation as any).getParent()?.navigate('HomeTab', { screen: 'Search' }); } catch {}
        }}
      >
        <Text style={{ fontSize: 16, marginRight: 8 }}>🔍</Text>
        <Text style={styles.searchPlaceholder}>Search products, brands…</Text>
        <View style={styles.searchQrBtn}>
          <Text style={{ fontSize: 13 }}>⌨️</Text>
        </View>
      </TouchableOpacity>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 32 }}
        refreshControl={
          <RefreshControl refreshing={isRefreshing} onRefresh={onRefresh} tintColor={colors.primary} />
        }
      >
        {renderPromoBadges()}
        {renderCategoryGrid()}
        {renderDeals()}
        {renderBrands()}
        {renderBrowseList()}
        <View style={{ height: 20 }} />
      </ScrollView>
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
    root: { flex: 1, backgroundColor: colors.background },

    header: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingHorizontal: 16,
      paddingTop: Platform.OS === 'ios' ? 52 : 14,
      paddingBottom: 10,
      backgroundColor: colors.surface,
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: colors.border,
    },
    headerTitle: {
      fontFamily: typography.fontFamily.bold,
      fontSize: 24,
      color: colors.text,
      letterSpacing: -0.5,
    },
    headerSub: {
      fontFamily: typography.fontFamily.regular,
      fontSize: 12,
      color: colors.textMuted,
      marginTop: 1,
    },
    headerBtn: {
      width: 38,
      height: 38,
      borderRadius: 19,
      backgroundColor: colors.surfaceVariant,
      justifyContent: 'center',
      alignItems: 'center',
    },

    searchTap: {
      flexDirection: 'row',
      alignItems: 'center',
      marginHorizontal: 16,
      marginTop: 12,
      marginBottom: 2,
      backgroundColor: colors.surface,
      borderRadius: 24,
      borderWidth: 1.5,
      borderColor: colors.border,
      paddingHorizontal: 14,
      paddingVertical: 10,
    },
    searchPlaceholder: {
      flex: 1,
      fontFamily: typography.fontFamily.regular,
      fontSize: 14,
      color: colors.textMuted,
    },
    searchQrBtn: {
      width: 30,
      height: 30,
      borderRadius: 15,
      backgroundColor: colors.surfaceVariant,
      justifyContent: 'center',
      alignItems: 'center',
    },

    promoBadges: {
      flexDirection: 'row',
      backgroundColor: colors.surface,
      marginTop: 12,
      paddingVertical: 14,
      paddingHorizontal: 8,
      borderTopWidth: StyleSheet.hairlineWidth,
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderColor: colors.border,
    },
    promoBadge: { flex: 1, alignItems: 'center', gap: 4 },
    promoBadgeIcon: {
      width: 42,
      height: 42,
      borderRadius: 21,
      backgroundColor: '#E8F0FE',
      justifyContent: 'center',
      alignItems: 'center',
    },
    promoBadgeLabel: {
      fontFamily: typography.fontFamily.semiBold,
      fontSize: 9,
      color: colors.text,
      textAlign: 'center',
    },
    promoBadgeSub: {
      fontFamily: typography.fontFamily.regular,
      fontSize: 9,
      color: colors.textMuted,
      textAlign: 'center',
    },

    section: {
      backgroundColor: colors.surface,
      marginTop: 10,
      paddingTop: 16,
      paddingBottom: 12,
    },

    catGrid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      paddingHorizontal: 12,
      gap: 10,
      marginBottom: 12,
    },
    catGridCard: {
      width: (SW - 44) / 2,
      height: 110,
      borderRadius: 16,
      justifyContent: 'flex-end',
      padding: 10,
      overflow: 'hidden',
    },
    catGridCardLarge: {
      width: SW - 36,
      height: 140,
    },
    catGridImg: {
      ...StyleSheet.absoluteFillObject as any,
      borderRadius: 16,
    },
    catGridEmoji: { fontSize: 36, position: 'absolute', top: 10, right: 12 },
    catGridEmojiLarge: { fontSize: 52, top: 14, right: 20 },
    catGridBadge: {
      borderRadius: 8,
      paddingHorizontal: 8,
      paddingVertical: 4,
      alignSelf: 'flex-start',
    },
    catGridBadgeText: {
      fontFamily: typography.fontFamily.bold,
      fontSize: 12,
      color: '#FFFFFF',
    },
    catGridCount: {
      fontFamily: typography.fontFamily.medium,
      fontSize: 10,
      marginTop: 3,
    },
    viewAllBtn: {
      marginHorizontal: 12,
      borderWidth: 1.5,
      borderRadius: 24,
      paddingVertical: 10,
      alignItems: 'center',
    },
    viewAllText: {
      fontFamily: typography.fontFamily.semiBold,
      fontSize: 14,
    },

    dealScroll: { paddingHorizontal: 16, paddingBottom: 4, gap: 10 },
    dealCard: {
      width: 145,
      backgroundColor: colors.surface,
      borderRadius: 14,
      borderWidth: 1,
      borderColor: colors.border,
      overflow: 'hidden',
    },
    dealImgWrap: { width: '100%', height: 120, backgroundColor: colors.surfaceVariant },
    dealImg: { width: '100%', height: '100%' },
    dealImgPlaceholder: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    dealBadge: {
      position: 'absolute', top: 7, left: 7,
      backgroundColor: '#DC3545',
      borderRadius: 6, paddingHorizontal: 6, paddingVertical: 2,
    },
    dealBadgeText: { fontFamily: typography.fontFamily.bold, fontSize: 10, color: '#FFF' },
    dealInfo: { padding: 9, gap: 2 },
    dealName: { fontFamily: typography.fontFamily.medium, fontSize: 12, color: colors.text, lineHeight: 17 },
    dealBrand: { fontFamily: typography.fontFamily.regular, fontSize: 10, color: colors.textMuted },
    dealPrice: { fontFamily: typography.fontFamily.bold, fontSize: 14, color: colors.primary, marginTop: 3 },
    dealOrigPrice: {
      fontFamily: typography.fontFamily.regular, fontSize: 11,
      color: colors.textMuted, textDecorationLine: 'line-through',
    },
    dealRating: { flexDirection: 'row', alignItems: 'center', gap: 3, marginTop: 2 },
    dealRatingText: { fontFamily: typography.fontFamily.semiBold, fontSize: 10, color: colors.text },

    brandScroll: { paddingHorizontal: 16, paddingBottom: 4, gap: 8 },
    brandPill: {
      alignItems: 'center',
      borderRadius: 16,
      paddingHorizontal: 12,
      paddingVertical: 10,
      width: 88,
      gap: 5,
    },
    brandLogo: { width: 48, height: 48, borderRadius: 8 },
    brandInitialWrap: { width: 48, height: 48, borderRadius: 24, justifyContent: 'center', alignItems: 'center' },
    brandInitial: { fontFamily: typography.fontFamily.bold, fontSize: 20, color: '#FFF' },
    brandName: { fontFamily: typography.fontFamily.semiBold, fontSize: 11, textAlign: 'center' },
    brandCount: { fontFamily: typography.fontFamily.regular, fontSize: 10, color: colors.textMuted, textAlign: 'center' },

    browseRow: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 16,
      paddingVertical: 13,
      gap: 14,
      backgroundColor: colors.surface,
    },
    browseIconWrap: {
      width: 48,
      height: 48,
      borderRadius: 24,
      justifyContent: 'center',
      alignItems: 'center',
    },
    browseName: {
      fontFamily: typography.fontFamily.semiBold,
      fontSize: 15,
      color: colors.text,
      marginBottom: 2,
    },
    browseCount: {
      fontFamily: typography.fontFamily.regular,
      fontSize: 12,
      color: colors.textMuted,
    },
    browseChevronWrap: {
      width: 30,
      height: 30,
      borderRadius: 15,
      justifyContent: 'center',
      alignItems: 'center',
    },
    browseChevron: {
      fontSize: 20,
      fontFamily: typography.fontFamily.bold,
    },
  });

export default CategoryListScreen;