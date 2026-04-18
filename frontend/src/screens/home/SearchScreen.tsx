import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  Animated,
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  FlatList,
  Image,
  ActivityIndicator,
  Dimensions,
  ScrollView,
  Modal,
  Pressable,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useTranslation } from 'react-i18next';
import { HomeStackParamList } from '../../navigation/types';
import { useTheme } from '../../hooks/useTheme';
import { useDebounce } from '../../hooks/useDebounce';
import { Product } from '../../types/product';
import { productService } from '../../api/services/productService';
import { getItem, setItem } from '../../utils/storage';
import { formatPrice } from '../../utils/formatPrice';
import { AppTheme } from '../../theme/lightTheme';

type Props = NativeStackScreenProps<HomeStackParamList, 'Search'>;

const RECENT_SEARCHES_KEY = '@klp_recent_searches';
const MAX_RECENT = 10;
const { width: SCREEN_WIDTH } = Dimensions.get('window');

const TRENDING = [
  'iPhone 15 Pro', 'MacBook Air M3', 'Samsung Galaxy S24', 'AirPods Pro',
  'iPad Pro', 'PS5', 'RTX 4090', 'Gaming Laptop',
];

const POPULAR_CATEGORIES = [
  { id: 'phones', label: 'Phones', icon: '📱', query: 'phone' },
  { id: 'laptops', label: 'Laptops', icon: '💻', query: 'laptop' },
  { id: 'audio', label: 'Audio', icon: '🎧', query: 'audio' },
  { id: 'tablets', label: 'Tablets', icon: '📟', query: 'tablet' },
  { id: 'accessories', label: 'Accessories', icon: '⌨️', query: 'accessory' },
  { id: 'cameras', label: 'Cameras', icon: '📷', query: 'camera' },
];

const SORT_OPTIONS = [
  { key: 'relevance', label: 'Most Relevant' },
  { key: 'price_asc', label: 'Price: Low to High' },
  { key: 'price_desc', label: 'Price: High to Low' },
  { key: 'rating', label: 'Highest Rated' },
  { key: 'newest', label: 'Newest First' },
  { key: 'popular', label: 'Most Popular' },
];

type ViewMode = 'grid' | 'list';
type SortKey = 'relevance' | 'price_asc' | 'price_desc' | 'rating' | 'newest' | 'popular';

// ── Skeleton placeholder card ──────────────────────────────────────────────────
const SkeletonCard = ({ viewMode }: { viewMode: ViewMode }) => {
  const cardW = (SCREEN_WIDTH - 48) / 2;
  if (viewMode === 'list') {
    return (
      <View style={{ flexDirection: 'row', backgroundColor: '#fff', borderRadius: 12, marginBottom: 12, padding: 12 }}>
        <View style={{ width: 80, height: 80, borderRadius: 10, backgroundColor: '#F1F3F5' }} />
        <View style={{ flex: 1, marginLeft: 12, justifyContent: 'space-between' }}>
          <View style={{ height: 14, borderRadius: 7, backgroundColor: '#F1F3F5', width: '80%', marginBottom: 6 }} />
          <View style={{ height: 12, borderRadius: 6, backgroundColor: '#F1F3F5', width: '50%', marginBottom: 6 }} />
          <View style={{ height: 16, borderRadius: 8, backgroundColor: '#F1F3F5', width: '40%' }} />
        </View>
      </View>
    );
  }
  return (
    <View style={{ width: cardW, backgroundColor: '#fff', borderRadius: 12, overflow: 'hidden', marginBottom: 12 }}>
      <View style={{ width: '100%', height: 150, backgroundColor: '#F1F3F5' }} />
      <View style={{ padding: 10 }}>
        <View style={{ height: 13, borderRadius: 6, backgroundColor: '#F1F3F5', width: '90%', marginBottom: 6 }} />
        <View style={{ height: 13, borderRadius: 6, backgroundColor: '#F1F3F5', width: '60%', marginBottom: 8 }} />
        <View style={{ height: 16, borderRadius: 8, backgroundColor: '#F1F3F5', width: '50%' }} />
      </View>
    </View>
  );
};

const SearchScreen: React.FC<Props> = ({ navigation }) => {
  const { t } = useTranslation();
  const theme = useTheme() as { theme: AppTheme };
  const { colors, typography, spacing, borderRadius } = theme.theme;

  const inputRef = useRef<TextInput>(null);
  const cancelAnim = useRef(new Animated.Value(0)).current;
  const cardW = (SCREEN_WIDTH - 48) / 2;

  const [query, setQuery] = useState('');
  const [isFocused, setIsFocused] = useState(false);
  const [results, setResults] = useState<Product[]>([]);
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [totalResults, setTotalResults] = useState(0);
  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  const [sortKey, setSortKey] = useState<SortKey>('relevance');
  const [showSortModal, setShowSortModal] = useState(false);
  const [activeFilter, setActiveFilter] = useState('All');

  const debouncedQuery = useDebounce(query, 400);
  const styles = makeStyles(colors, typography, spacing, borderRadius, cardW);

  // Load recent searches
  useEffect(() => {
    (async () => {
      const stored = await getItem(RECENT_SEARCHES_KEY);
      if (stored) setRecentSearches(JSON.parse(stored));
    })();
    // auto-focus after mount
    const t2 = setTimeout(() => inputRef.current?.focus(), 100);
    return () => clearTimeout(t2);
  }, []);

  // Search on debounced query change
  useEffect(() => {
    if (debouncedQuery.trim().length >= 2) {
      performSearch(debouncedQuery.trim());
    } else {
      setResults([]);
      setHasSearched(false);
      setTotalResults(0);
    }
  }, [debouncedQuery]);

  const sortResults = useCallback((data: Product[], key: SortKey): Product[] => {
    const copy = [...data];
    switch (key) {
      case 'price_asc':  return copy.sort((a, b) => (a.sale_price || a.price) - (b.sale_price || b.price));
      case 'price_desc': return copy.sort((a, b) => (b.sale_price || b.price) - (a.sale_price || a.price));
      case 'rating':     return copy.sort((a, b) => Number(b.average_rating) - Number(a.average_rating));
      case 'newest':     return copy.sort((a, b) => (b.id > a.id ? 1 : -1));
      case 'popular':    return copy.sort((a, b) => b.review_count - a.review_count);
      default:           return copy;
    }
  }, []);

  const performSearch = async (searchQuery: string) => {
    setIsLoading(true);
    setHasSearched(true);
    try {
      const response = await productService.searchProducts(searchQuery);
      const data: Product[] = response.data.data ?? [];
      setResults(sortResults(data, sortKey));
      setTotalResults(response.data.meta?.total ?? data.length);
    } catch {
      setResults([]);
      setTotalResults(0);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    setResults((prev) => sortResults(prev, sortKey));
  }, [sortKey]);

  const saveRecentSearch = async (term: string) => {
    if (!term.trim()) return;
    const updated = [term, ...recentSearches.filter((s) => s !== term)].slice(0, MAX_RECENT);
    setRecentSearches(updated);
    await setItem(RECENT_SEARCHES_KEY, JSON.stringify(updated));
  };

  const deleteRecentSearch = async (term: string) => {
    const updated = recentSearches.filter((s) => s !== term);
    setRecentSearches(updated);
    await setItem(RECENT_SEARCHES_KEY, JSON.stringify(updated));
  };

  const handleClearRecent = async () => {
    setRecentSearches([]);
    await setItem(RECENT_SEARCHES_KEY, JSON.stringify([]));
  };

  const handleSelectTerm = (term: string) => {
    setQuery(term);
    saveRecentSearch(term);
  };

  const handleFocus = () => {
    setIsFocused(true);
    Animated.spring(cancelAnim, { toValue: 1, useNativeDriver: false, tension: 120, friction: 8 }).start();
  };

  const handleBlur = () => {
    if (!query) {
      setIsFocused(false);
      Animated.spring(cancelAnim, { toValue: 0, useNativeDriver: false, tension: 120, friction: 8 }).start();
    }
  };

  const handleCancel = () => {
    setQuery('');
    setResults([]);
    setHasSearched(false);
    setTotalResults(0);
    setIsFocused(false);
    inputRef.current?.blur();
    Animated.spring(cancelAnim, { toValue: 0, useNativeDriver: false, tension: 120, friction: 8 }).start();
  };

  const handleSubmit = () => {
    if (query.trim()) saveRecentSearch(query.trim());
  };

  const handleNavigateProduct = (item: Product) => {
    saveRecentSearch(query.trim() || item.name);
    navigation.navigate('ProductDetail', { slug: item.slug });
  };

  const filterChips = ['All', 'Phones', 'Laptops', 'Audio', 'Accessories'];

  const filteredResults = activeFilter === 'All'
    ? results
    : results.filter((p) =>
        p.category_name?.toLowerCase().includes(activeFilter.toLowerCase()) ||
        p.name?.toLowerCase().includes(activeFilter.toLowerCase()),
      );

  const discountPct = (item: Product) => {
    if (item.sale_price && item.price && item.price > item.sale_price) {
      return Math.round(((item.price - item.sale_price) / item.price) * 100);
    }
    return 0;
  };

  // ── Grid Card ──────────────────────────────────────────────────────────────
  const renderGridCard = ({ item }: { item: Product }) => {
    const imageUrl = item.images?.[0]?.image_url;
    const actualPrice = item.sale_price || item.price;
    const pct = discountPct(item);
    return (
      <TouchableOpacity style={styles.gridCard} onPress={() => handleNavigateProduct(item)} activeOpacity={0.85}>
        <View style={styles.gridImageWrap}>
          {imageUrl ? (
            <Image source={{ uri: imageUrl }} style={styles.gridImage} resizeMode="cover" />
          ) : (
            <View style={[styles.gridImage, styles.imagePlaceholder]}><Text style={{ fontSize: 32 }}>📱</Text></View>
          )}
          {pct > 0 && (
            <View style={styles.discountBadge}><Text style={styles.discountBadgeText}>-{pct}%</Text></View>
          )}
        </View>
        <View style={styles.gridInfo}>
          {item.brand_name ? <Text style={styles.brandLabel} numberOfLines={1}>{item.brand_name}</Text> : null}
          <Text style={styles.gridName} numberOfLines={2}>{item.name}</Text>
          <View style={styles.ratingRow}>
            <Text style={styles.starIcon}>⭐</Text>
            <Text style={styles.ratingText}>{Number(item.average_rating).toFixed(1)}</Text>
            <Text style={styles.ratingCount}>({item.review_count})</Text>
          </View>
          <View style={styles.priceRow}>
            <Text style={styles.gridPrice}>{formatPrice(actualPrice)}</Text>
            {pct > 0 && <Text style={styles.gridOrigPrice}>{formatPrice(item.price)}</Text>}
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  // ── List Card ──────────────────────────────────────────────────────────────
  const renderListCard = ({ item }: { item: Product }) => {
    const imageUrl = item.images?.[0]?.image_url;
    const actualPrice = item.sale_price || item.price;
    const pct = discountPct(item);
    return (
      <TouchableOpacity style={styles.listCard} onPress={() => handleNavigateProduct(item)} activeOpacity={0.85}>
        <View style={styles.listImageWrap}>
          {imageUrl ? (
            <Image source={{ uri: imageUrl }} style={styles.listImage} resizeMode="cover" />
          ) : (
            <View style={[styles.listImage, styles.imagePlaceholder]}><Text style={{ fontSize: 28 }}>📱</Text></View>
          )}
          {pct > 0 && (
            <View style={styles.discountBadge}><Text style={styles.discountBadgeText}>-{pct}%</Text></View>
          )}
        </View>
        <View style={styles.listInfo}>
          {item.brand_name ? <Text style={styles.brandLabel} numberOfLines={1}>{item.brand_name}</Text> : null}
          <Text style={styles.listName} numberOfLines={2}>{item.name}</Text>
          <View style={styles.ratingRow}>
            <Text style={styles.starIcon}>⭐</Text>
            <Text style={styles.ratingText}>{Number(item.average_rating).toFixed(1)}</Text>
            <Text style={styles.ratingCount}>({item.review_count})</Text>
          </View>
          <View style={styles.listPriceRow}>
            <Text style={styles.listPrice}>{formatPrice(actualPrice)}</Text>
            {pct > 0 && <Text style={styles.listOrigPrice}>{formatPrice(item.price)}</Text>}
          </View>
          <View style={styles.listStockRow}>
            <View style={[styles.stockDot, { backgroundColor: (item.stock ?? 0) > 0 ? colors.success : colors.error }]} />
            <Text style={[styles.stockText, { color: (item.stock ?? 0) > 0 ? colors.success : colors.error }]}>
              {(item.stock ?? 0) > 0 ? 'In Stock' : 'Out of Stock'}
            </Text>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  // ── Skeletons ──────────────────────────────────────────────────────────────
  const renderSkeletons = () => (
    <View style={{ paddingHorizontal: 16, paddingTop: 12 }}>
      {viewMode === 'grid' ? (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' }}>
          {[0, 1, 2, 3].map((i) => <SkeletonCard key={i} viewMode="grid" />)}
        </View>
      ) : (
        [0, 1, 2, 3].map((i) => <SkeletonCard key={i} viewMode="list" />)
      )}
    </View>
  );

  // ── Sort Bottom Sheet Modal ────────────────────────────────────────────────
  const renderSortModal = () => (
    <Modal visible={showSortModal} transparent animationType="slide" onRequestClose={() => setShowSortModal(false)}>
      <Pressable style={styles.modalOverlay} onPress={() => setShowSortModal(false)}>
        <Pressable style={styles.sortSheet} onPress={(e) => e.stopPropagation()}>
          <View style={styles.sortHandle} />
          <Text style={styles.sortTitle}>Sort By</Text>
          {SORT_OPTIONS.map((opt) => (
            <TouchableOpacity
              key={opt.key}
              style={styles.sortOption}
              onPress={() => { setSortKey(opt.key as SortKey); setShowSortModal(false); }}
            >
              <Text style={[styles.sortOptionText, sortKey === opt.key && { color: colors.primary, fontFamily: typography.fontFamily.semiBold }]}>
                {opt.label}
              </Text>
              {sortKey === opt.key && <Text style={{ color: colors.primary, fontSize: 16 }}>✓</Text>}
            </TouchableOpacity>
          ))}
        </Pressable>
      </Pressable>
    </Modal>
  );

  // ── Discovery (empty query) ────────────────────────────────────────────────
  const renderDiscovery = () => (
    <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>🔥 Trending Now</Text>
        </View>
        <View style={styles.trendingWrap}>
          {TRENDING.map((term) => (
            <TouchableOpacity key={term} style={styles.trendingChip} onPress={() => handleSelectTerm(term)}>
              <Text style={styles.trendingChipText}>{term}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {recentSearches.length > 0 && (
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Recent Searches</Text>
            <TouchableOpacity onPress={handleClearRecent}>
              <Text style={styles.clearAllBtn}>Clear All</Text>
            </TouchableOpacity>
          </View>
          {recentSearches.map((term) => (
            <TouchableOpacity key={term} style={styles.recentItem} onPress={() => handleSelectTerm(term)}>
              <Text style={styles.recentIcon}>🕐</Text>
              <Text style={styles.recentText} numberOfLines={1}>{term}</Text>
              <TouchableOpacity
                style={styles.recentDeleteBtn}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                onPress={() => deleteRecentSearch(term)}
              >
                <Text style={styles.recentDeleteText}>✕</Text>
              </TouchableOpacity>
            </TouchableOpacity>
          ))}
        </View>
      )}

      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Browse Categories</Text>
        </View>
        <View style={styles.categoryGrid}>
          {POPULAR_CATEGORIES.map((cat) => (
            <TouchableOpacity key={cat.id} style={styles.categoryCard} onPress={() => handleSelectTerm(cat.query)}>
              <Text style={{ fontSize: 26, marginBottom: 6 }}>{cat.icon}</Text>
              <Text style={styles.categoryLabel}>{cat.label}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>
    </ScrollView>
  );

  // ── No Results ─────────────────────────────────────────────────────────────
  const renderNoResults = () => (
    <ScrollView contentContainerStyle={styles.noResultsWrap} showsVerticalScrollIndicator={false}>
      <Text style={{ fontSize: 56, textAlign: 'center', marginBottom: 16 }}>🔍</Text>
      <Text style={styles.noResultsTitle}>No results for "{query}"</Text>
      <Text style={styles.noResultsSub}>Try different keywords or browse below</Text>
      <View style={{ width: '100%', marginTop: 24 }}>
        <Text style={[styles.sectionTitle, { marginBottom: 12 }]}>Try searching for</Text>
        <View style={styles.trendingWrap}>
          {TRENDING.slice(0, 4).map((term) => (
            <TouchableOpacity key={term} style={styles.trendingChip} onPress={() => handleSelectTerm(term)}>
              <Text style={styles.trendingChipText}>{term}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>
    </ScrollView>
  );

  return (
    <View style={styles.container}>
      {/* ── Search Header ──────────────────────────────────────────────────── */}
      <View style={styles.searchHeader}>
        {/* Back button — simple arrow, no box */}
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.backBtn}
          activeOpacity={0.6}
          hitSlop={{ top: 12, bottom: 12, left: 12, right: 8 }}
        >
          <Text style={styles.backArrow}>←</Text>
        </TouchableOpacity>

        {/* Search pill input */}
        <View style={[styles.inputWrap, isFocused && styles.inputWrapFocused]}>
          {/* Magnifier icon — pure Views, no emoji */}
          <View style={styles.searchIconBox}>
            <View style={styles.searchIconCircle} />
            <View style={styles.searchIconHandle} />
          </View>

          <TextInput
            ref={inputRef}
            style={styles.input}
            placeholder="Search products, brands..."
            placeholderTextColor={colors.textMuted}
            value={query}
            onChangeText={setQuery}
            onSubmitEditing={handleSubmit}
            onFocus={handleFocus}
            onBlur={handleBlur}
            returnKeyType="search"
            autoCorrect={false}
            autoCapitalize="none"
          />

          {query.length > 0 && (
            <TouchableOpacity
              style={styles.clearBtn}
              onPress={() => { setQuery(''); setResults([]); setHasSearched(false); setTotalResults(0); inputRef.current?.focus(); }}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            >
              <View style={styles.clearBtnCircle}>
                <Text style={styles.clearBtnIcon}>✕</Text>
              </View>
            </TouchableOpacity>
          )}
        </View>


      </View>

      {/* ── Filter / Sort Bar ─────────────────────────────────────────────── */}
      {hasSearched && !isLoading && (
        <View style={styles.filterBar}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterBarInner}>
            <TouchableOpacity style={styles.sortBtn} onPress={() => setShowSortModal(true)}>
              <Text style={styles.sortBtnIcon}>↕</Text>
              <Text style={styles.sortBtnText}>{SORT_OPTIONS.find((o) => o.key === sortKey)?.label ?? 'Sort'}</Text>
              <Text style={styles.sortBtnChevron}>▾</Text>
            </TouchableOpacity>
            <View style={styles.filterDivider} />
            {filterChips.map((chip) => (
              <TouchableOpacity
                key={chip}
                style={[styles.filterChip, activeFilter === chip && styles.filterChipActive]}
                onPress={() => setActiveFilter(chip)}
              >
                <Text style={[styles.filterChipText, activeFilter === chip && styles.filterChipTextActive]}>{chip}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
          <View style={styles.viewToggle}>
            <TouchableOpacity
              style={[styles.viewToggleBtn, viewMode === 'grid' && styles.viewToggleBtnActive]}
              onPress={() => setViewMode('grid')}
            >
              <Text style={[styles.viewToggleIcon, viewMode === 'grid' && { color: colors.primary }]}>⊞</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.viewToggleBtn, viewMode === 'list' && styles.viewToggleBtnActive]}
              onPress={() => setViewMode('list')}
            >
              <Text style={[styles.viewToggleIcon, viewMode === 'list' && { color: colors.primary }]}>≡</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      {/* ── Result Count ──────────────────────────────────────────────────── */}
      {hasSearched && !isLoading && filteredResults.length > 0 && (
        <View style={styles.resultCountBar}>
          <Text style={styles.resultCountText}>
            <Text style={{ fontFamily: typography.fontFamily.semiBold, color: colors.text }}>{filteredResults.length}</Text>
            {totalResults > filteredResults.length ? `/${totalResults}` : ''}{' '}results
            {query ? <Text> for <Text style={{ fontFamily: typography.fontFamily.semiBold, color: colors.primary }}>"{query}"</Text></Text> : ''}
          </Text>
        </View>
      )}

      {/* ── Loading ───────────────────────────────────────────────────────── */}
      {isLoading && renderSkeletons()}

      {/* ── Discovery ─────────────────────────────────────────────────────── */}
      {!isLoading && !hasSearched && renderDiscovery()}

      {/* ── No Results ────────────────────────────────────────────────────── */}
      {!isLoading && hasSearched && filteredResults.length === 0 && renderNoResults()}

      {/* ── Results ───────────────────────────────────────────────────────── */}
      {!isLoading && hasSearched && filteredResults.length > 0 && (
        viewMode === 'grid' ? (
          <FlatList
            key="grid"
            data={filteredResults}
            renderItem={renderGridCard}
            keyExtractor={(item) => item.id}
            numColumns={2}
            columnWrapperStyle={styles.gridRow}
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          />
        ) : (
          <FlatList
            key="list"
            data={filteredResults}
            renderItem={renderListCard}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          />
        )
      )}

      {renderSortModal()}
    </View>
  );
};

// ─────────────────────────────────────────────────────────────────────────────
const makeStyles = (
  colors: AppTheme['colors'],
  typography: AppTheme['typography'],
  spacing: AppTheme['spacing'],
  borderRadius: AppTheme['borderRadius'],
  cardW: number,
) =>
  StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },

    // ── Header ──────────────────────────────────────────────────────────────
    searchHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 16,
      paddingVertical: 12,
      backgroundColor: '#FFFFFF',
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: 'rgba(0,0,0,0.08)',
      gap: 10,
    },
    // Back button — no box, just a clean arrow link
    backBtn: {
      justifyContent: 'center',
      alignItems: 'center',
      flexShrink: 0,
      paddingRight: 2,
    },
    backArrow: {
      fontSize: 26,
      color: colors.primary,
      fontFamily: typography.fontFamily.medium,
      lineHeight: 30,
    },
    // Input pill
    inputWrap: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: '#F2F2F7',
      borderRadius: 12,
      paddingLeft: 12,
      paddingRight: 8,
      height: 44,
    },
    inputWrapFocused: {
      backgroundColor: '#FFFFFF',
      borderWidth: 1.5,
      borderColor: colors.primary,
      shadowColor: colors.primary,
      shadowOffset: { width: 0, height: 0 },
      shadowOpacity: 0.18,
      shadowRadius: 6,
    },
    // Search icon (View-based magnifier — no emoji)
    searchIconBox: {
      width: 18,
      height: 18,
      marginRight: 9,
      position: 'relative',
      justifyContent: 'center',
      alignItems: 'center',
      flexShrink: 0,
    },
    searchIconCircle: {
      position: 'absolute',
      top: 0,
      left: 0,
      width: 13,
      height: 13,
      borderRadius: 7,
      borderWidth: 2,
      borderColor: '#9CA3AF',
    },
    searchIconHandle: {
      position: 'absolute',
      bottom: 0,
      right: 0,
      width: 6,
      height: 2,
      borderRadius: 1,
      backgroundColor: '#9CA3AF',
      transform: [{ rotate: '45deg' }],
    },
    input: {
      flex: 1,
      fontFamily: typography.fontFamily.regular,
      fontSize: 15,
      color: colors.text,
      paddingVertical: 0,
      paddingHorizontal: 0,
      // suppress browser default focus outline on web
      outlineWidth: 0,
      outlineStyle: 'none',
    } as any,
    // Clear ✕ button
    clearBtn: {
      marginLeft: 4,
      justifyContent: 'center',
      alignItems: 'center',
    },
    clearBtnCircle: {
      width: 18,
      height: 18,
      borderRadius: 9,
      backgroundColor: '#C7C7CC',
      justifyContent: 'center',
      alignItems: 'center',
    },
    clearBtnIcon: { fontSize: 8, color: '#FFFFFF', textAlign: 'center', lineHeight: 12 },
    // Cancel text button
    cancelBtn: {
      paddingLeft: 4,
      paddingVertical: 8,
      justifyContent: 'center',
      alignItems: 'center',
    },
    cancelText: {
      fontFamily: typography.fontFamily.semiBold,
      fontSize: 15,
      color: colors.primary,
      includeFontPadding: false,
    },

    // Filter bar
    filterBar: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: colors.surface,
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: colors.border,
    },
    filterBarInner: { paddingHorizontal: 12, paddingVertical: 8, gap: 8, alignItems: 'center' },
    sortBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
      paddingHorizontal: 12,
      paddingVertical: 6,
      borderRadius: borderRadius.full,
      backgroundColor: colors.surfaceVariant,
    },
    sortBtnIcon: { fontSize: 11, color: colors.text },
    sortBtnText: { fontFamily: typography.fontFamily.medium, fontSize: typography.fontSize.xs, color: colors.text },
    sortBtnChevron: { fontSize: 9, color: colors.textSecondary },
    filterDivider: { width: 1, height: 18, backgroundColor: colors.border, marginHorizontal: 2 },
    filterChip: {
      paddingHorizontal: 14,
      paddingVertical: 6,
      borderRadius: borderRadius.full,
      backgroundColor: colors.surfaceVariant,
    },
    filterChipActive: { backgroundColor: colors.primary },
    filterChipText: { fontFamily: typography.fontFamily.medium, fontSize: typography.fontSize.xs, color: colors.textSecondary },
    filterChipTextActive: { color: '#fff' },
    viewToggle: { flexDirection: 'row', alignItems: 'center', paddingRight: 8, gap: 2 },
    viewToggleBtn: { width: 30, height: 30, justifyContent: 'center', alignItems: 'center', borderRadius: borderRadius.sm },
    viewToggleBtnActive: { backgroundColor: colors.surfaceVariant },
    viewToggleIcon: { fontSize: 18, color: colors.textMuted },

    // Result count
    resultCountBar: { paddingHorizontal: 16, paddingVertical: 8 },
    resultCountText: { fontFamily: typography.fontFamily.regular, fontSize: typography.fontSize.sm, color: colors.textSecondary },

    listContent: { paddingHorizontal: 16, paddingTop: 4, paddingBottom: 32 },

    // Grid card
    gridRow: { justifyContent: 'space-between', marginBottom: 12 },
    gridCard: { width: cardW, backgroundColor: colors.surface, borderRadius: borderRadius.lg, overflow: 'hidden' },
    gridImageWrap: { width: '100%', height: 150, position: 'relative' },
    gridImage: { width: '100%', height: '100%' },
    imagePlaceholder: { backgroundColor: colors.surfaceVariant, justifyContent: 'center', alignItems: 'center' },
    discountBadge: {
      position: 'absolute',
      top: 8,
      right: 8,
      backgroundColor: colors.error,
      borderRadius: 6,
      paddingHorizontal: 6,
      paddingVertical: 2,
    },
    discountBadgeText: { fontFamily: typography.fontFamily.bold, fontSize: 10, color: '#fff' },
    gridInfo: { padding: 10 },
    brandLabel: {
      fontFamily: typography.fontFamily.medium,
      fontSize: 10,
      color: colors.primary,
      textTransform: 'uppercase',
      letterSpacing: 0.5,
      marginBottom: 2,
    },
    gridName: { fontFamily: typography.fontFamily.medium, fontSize: typography.fontSize.sm, color: colors.text, marginBottom: 4, height: 36 },
    ratingRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 6 },
    starIcon: { fontSize: 11 },
    ratingText: { fontFamily: typography.fontFamily.medium, fontSize: 11, color: colors.rating, marginLeft: 2 },
    ratingCount: { fontFamily: typography.fontFamily.regular, fontSize: 10, color: colors.textMuted, marginLeft: 2 },
    priceRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
    gridPrice: { fontFamily: typography.fontFamily.bold, fontSize: typography.fontSize.base, color: colors.primary },
    gridOrigPrice: { fontFamily: typography.fontFamily.regular, fontSize: 11, color: colors.textMuted, textDecorationLine: 'line-through' },

    // List card
    listCard: {
      flexDirection: 'row',
      backgroundColor: colors.surface,
      borderRadius: borderRadius.lg,
      overflow: 'hidden',
      marginBottom: 12,
      padding: 10,
    },
    listImageWrap: { width: 100, height: 100, borderRadius: 10, overflow: 'hidden', position: 'relative' },
    listImage: { width: '100%', height: '100%', borderRadius: 10 },
    listInfo: { flex: 1, marginLeft: 12, justifyContent: 'space-between' },
    listName: { fontFamily: typography.fontFamily.medium, fontSize: typography.fontSize.base, color: colors.text, marginBottom: 4 },
    listPriceRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 4 },
    listPrice: { fontFamily: typography.fontFamily.bold, fontSize: typography.fontSize.md, color: colors.primary },
    listOrigPrice: { fontFamily: typography.fontFamily.regular, fontSize: 12, color: colors.textMuted, textDecorationLine: 'line-through' },
    listStockRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
    stockDot: { width: 7, height: 7, borderRadius: 4 },
    stockText: { fontFamily: typography.fontFamily.medium, fontSize: 11 },

    // Discovery sections
    section: { paddingHorizontal: 16, marginBottom: 4 },
    sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, marginTop: 20 },
    sectionTitle: { fontFamily: typography.fontFamily.semiBold, fontSize: typography.fontSize.md, color: colors.text },
    clearAllBtn: { fontFamily: typography.fontFamily.medium, fontSize: typography.fontSize.sm, color: colors.error },

    // Trending
    trendingWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
    trendingChip: {
      paddingHorizontal: 14,
      paddingVertical: 8,
      borderRadius: borderRadius.full,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
    },
    trendingChipText: { fontFamily: typography.fontFamily.medium, fontSize: typography.fontSize.sm, color: colors.text },

    // Recent
    recentItem: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: 13,
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: colors.border,
    },
    recentIcon: { fontSize: 15, marginRight: 12, color: colors.textMuted },
    recentText: { flex: 1, fontFamily: typography.fontFamily.regular, fontSize: typography.fontSize.base, color: colors.text },
    recentDeleteBtn: { paddingLeft: 8 },
    recentDeleteText: { fontSize: 13, color: colors.textMuted },

    // Category grid
    categoryGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, paddingBottom: 16 },
    categoryCard: {
      width: (SCREEN_WIDTH - 52) / 3,
      backgroundColor: colors.surface,
      borderRadius: borderRadius.lg,
      paddingVertical: 16,
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 1,
      borderColor: colors.border,
    },
    categoryLabel: { fontFamily: typography.fontFamily.medium, fontSize: typography.fontSize.xs, color: colors.text, textAlign: 'center' },

    // No results
    noResultsWrap: { alignItems: 'center', paddingHorizontal: 32, paddingTop: 40, paddingBottom: 32 },
    noResultsTitle: { fontFamily: typography.fontFamily.semiBold, fontSize: typography.fontSize.lg, color: colors.text, textAlign: 'center', marginBottom: 8 },
    noResultsSub: { fontFamily: typography.fontFamily.regular, fontSize: typography.fontSize.base, color: colors.textSecondary, textAlign: 'center' },

    // Sort modal
    modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.45)', justifyContent: 'flex-end' },
    sortSheet: {
      backgroundColor: colors.surface,
      borderTopLeftRadius: 20,
      borderTopRightRadius: 20,
      paddingBottom: 32,
      paddingHorizontal: 20,
    },
    sortHandle: { width: 36, height: 4, borderRadius: 2, backgroundColor: colors.border, alignSelf: 'center', marginTop: 12, marginBottom: 16 },
    sortTitle: { fontFamily: typography.fontFamily.bold, fontSize: typography.fontSize.lg, color: colors.text, marginBottom: 12 },
    sortOption: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingVertical: 14,
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: colors.border,
    },
    sortOptionText: { fontFamily: typography.fontFamily.regular, fontSize: typography.fontSize.base, color: colors.text },
  });

export default SearchScreen;