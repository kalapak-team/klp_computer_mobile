import React, { useCallback, useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Image,
  RefreshControl,
  ActivityIndicator,
  Alert,
  Animated,
  Platform,
  StatusBar,
  Dimensions,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { CartStackParamList } from '../../navigation/types';
import { useTheme } from '../../hooks/useTheme';
import { useCart } from '../../hooks/useCart';
import { CartItem } from '../../types/cart';
import { formatPrice } from '../../utils/formatPrice';
import { AppTheme } from '../../theme/lightTheme';

type Props = NativeStackScreenProps<CartStackParamList, 'Cart'>;

const { width: SW } = Dimensions.get('window');

// ─── Skeleton ────────────────────────────────────────────────────────────────
const Skel: React.FC<{ w: number | string; h: number; r?: number; mb?: number }> = ({ w, h, r = 8, mb = 0 }) => {
  const anim = useRef(new Animated.Value(0.4)).current;
  React.useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(anim, { toValue: 1, duration: 650, useNativeDriver: true }),
        Animated.timing(anim, { toValue: 0.4, duration: 650, useNativeDriver: true }),
      ]),
    ).start();
  }, []);
  return (
    <Animated.View style={{ width: w as any, height: h, borderRadius: r, backgroundColor: '#E0E0E0', opacity: anim, marginBottom: mb }} />
  );
};

// ─── Main ────────────────────────────────────────────────────────────────────
const CartScreen: React.FC<Props> = ({ navigation }) => {
  const theme = useTheme() as { theme: AppTheme };
  const { colors, typography, borderRadius, shadows, spacing } = theme.theme;
  const { items, cart, isLoading, updateQuantity, removeFromCart, clearCart, refreshCart } = useCart();

  const [refreshing, setRefreshing] = useState(false);
  const [updatingItems, setUpdatingItems] = useState<Set<string>>(new Set());
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [selectMode, setSelectMode] = useState(false);

  const styles = makeStyles(colors, typography, borderRadius, shadows, spacing);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await refreshCart();
    setRefreshing(false);
  }, [refreshCart]);

  // ── Quantity update ───────────────────────────────────────────────────────
  const handleQty = async (itemId: string, newQty: number) => {
    if (newQty < 1) return;
    setUpdatingItems((prev) => new Set(prev).add(itemId));
    try {
      await updateQuantity(itemId, newQty);
    } catch {
      Alert.alert('Error', 'Failed to update quantity. Please try again.');
    } finally {
      setUpdatingItems((prev) => { const n = new Set(prev); n.delete(itemId); return n; });
    }
  };

  // ── Remove ────────────────────────────────────────────────────────────────
  const handleRemove = (itemId: string, name: string) => {
    Alert.alert('Remove Item', `Remove "${name}" from your cart?`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Remove', style: 'destructive', onPress: () => removeFromCart(itemId) },
    ]);
  };

  // ── Clear all ─────────────────────────────────────────────────────────────
  const handleClearAll = () => {
    Alert.alert('Clear Cart', 'Remove all items from your cart?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Clear All', style: 'destructive', onPress: () => clearCart() },
    ]);
  };

  // ── Selection toggle ──────────────────────────────────────────────────────
  const toggleSelect = (id: string) => {
    setSelectedIds((prev) => {
      const n = new Set(prev);
      n.has(id) ? n.delete(id) : n.add(id);
      return n;
    });
  };
  const toggleSelectAll = () => {
    if (selectedIds.size === items.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(items.map((i) => i.id)));
    }
  };

  // ── Computed totals ───────────────────────────────────────────────────────
  const itemCount   = items.reduce((s, i) => s + i.quantity, 0);
  const subtotal    = cart?.subtotal ?? items.reduce((s, i) => s + i.price * i.quantity, 0);
  const discount    = cart?.discount ?? 0;
  const total       = cart?.total ?? subtotal - discount;
  const savings     = discount;
  const FREE_SHIP_THRESHOLD = 50;
  const freeShipping = total >= FREE_SHIP_THRESHOLD;
  const amtToFree   = Math.max(0, FREE_SHIP_THRESHOLD - total);

  // ── Skeleton loading ──────────────────────────────────────────────────────
  if (isLoading && items.length === 0) {
    return (
      <View style={styles.root}>
        <View style={styles.header}>
          <Skel w={130} h={22} r={6} />
          <Skel w={70} h={30} r={8} />
        </View>
        <View style={{ padding: 16, gap: 12 }}>
          {[...Array(3)].map((_, i) => (
            <View key={i} style={[styles.itemCard, { padding: 12, gap: 10 }]}>
              <Skel w={96} h={96} r={12} />
              <View style={{ flex: 1, gap: 8 }}>
                <Skel w="80%" h={14} r={5} />
                <Skel w="50%" h={12} r={5} />
                <Skel w="40%" h={18} r={5} />
                <Skel w="60%" h={32} r={10} />
              </View>
            </View>
          ))}
        </View>
      </View>
    );
  }

  // ── Empty cart ────────────────────────────────────────────────────────────
  const renderEmpty = () => (
    <View style={styles.emptyWrap}>
      <View style={styles.emptyIconCircle}>
        <Text style={{ fontSize: 64 }}>🛒</Text>
      </View>
      <Text style={styles.emptyTitle}>Your cart is empty</Text>
      <Text style={styles.emptySub}>
        Looks like you haven't added anything yet.{'\n'}Start exploring amazing tech deals!
      </Text>
      <TouchableOpacity
        style={styles.emptyShopBtn}
        activeOpacity={0.85}
        onPress={() => navigation.getParent()?.navigate('ShopTab')}
      >
        <Text style={styles.emptyShopBtnText}>Browse Products</Text>
      </TouchableOpacity>
      <TouchableOpacity
        style={styles.emptyHomeBtn}
        activeOpacity={0.8}
        onPress={() => navigation.getParent()?.navigate('HomeTab')}
      >
        <Text style={styles.emptyHomeBtnText}>Go to Home</Text>
      </TouchableOpacity>
    </View>
  );

  // ── Single cart item ──────────────────────────────────────────────────────
  const renderItem = ({ item, index }: { item: CartItem; index: number }) => {
    const imgUrl = item.product?.images?.find((i) => i.is_primary)?.image_url
      ?? item.product?.images?.[0]?.image_url;
    const isUpdating = updatingItems.has(item.id);
    const isSelected = selectedIds.has(item.id);
    const hasSalePrice = item.product?.sale_price && item.product.sale_price < item.product.price;
    const itemTotal = item.price * item.quantity;

    return (
      <View style={[styles.itemCard, isSelected && styles.itemCardSelected]}>
        {/* Select checkbox (visible in select mode) */}
        {selectMode && (
          <TouchableOpacity style={styles.checkbox} onPress={() => toggleSelect(item.id)} activeOpacity={0.7}>
            <View style={[styles.checkboxBox, isSelected && styles.checkboxBoxActive]}>
              {isSelected && <Text style={styles.checkboxTick}>✓</Text>}
            </View>
          </TouchableOpacity>
        )}

        {/* Product image */}
        <TouchableOpacity
          activeOpacity={0.85}
          onPress={() => {
            try { (navigation as any).getParent()?.navigate('HomeTab', { screen: 'ProductDetail', params: { slug: item.product?.slug } }); } catch {}
          }}
        >
          <View style={styles.imgWrap}>
            {imgUrl
              ? <Image source={{ uri: imgUrl }} style={styles.itemImg} resizeMode="cover" />
              : <View style={styles.imgPlaceholder}><Text style={{ fontSize: 32 }}>📦</Text></View>
            }
            {hasSalePrice && (
              <View style={styles.saleChip}>
                <Text style={styles.saleChipText}>SALE</Text>
              </View>
            )}
          </View>
        </TouchableOpacity>

        {/* Info column */}
        <View style={styles.infoCol}>
          {/* Brand */}
          {item.product?.brand_name && (
            <Text style={styles.itemBrand} numberOfLines={1}>{item.product.brand_name}</Text>
          )}
          {/* Name */}
          <Text style={styles.itemName} numberOfLines={2}>{item.product?.name}</Text>

          {/* Variant chip */}
          {item.variant && (
            <View style={styles.variantChip}>
              <Text style={styles.variantText}>{item.variant.name}</Text>
            </View>
          )}

          {/* Stock indicator */}
          <View style={styles.stockRow}>
            <View style={[styles.stockDot, { backgroundColor: (item.product?.stock ?? 10) > 5 ? colors.success : colors.warning }]} />
            <Text style={styles.stockText}>
              {(item.product?.stock ?? 10) > 10
                ? 'In Stock'
                : (item.product?.stock ?? 0) > 0
                  ? `Only ${item.product?.stock} left`
                  : 'Out of Stock'}
            </Text>
          </View>

          {/* Price row */}
          <View style={styles.priceRow}>
            <Text style={styles.itemPrice}>{formatPrice(item.price)}</Text>
            {hasSalePrice && (
              <Text style={styles.itemOrigPrice}>{formatPrice(item.product!.price)}</Text>
            )}
          </View>

          {/* Bottom: stepper + actions */}
          <View style={styles.itemActions}>
            {/* Quantity stepper */}
            <View style={styles.stepper}>
              <TouchableOpacity
                style={[styles.stepBtn, item.quantity <= 1 && styles.stepBtnDim]}
                onPress={() => handleQty(item.id, item.quantity - 1)}
                disabled={item.quantity <= 1 || isUpdating}
                hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
              >
                <Text style={[styles.stepBtnText, item.quantity <= 1 && { color: colors.textMuted }]}>−</Text>
              </TouchableOpacity>
              <View style={styles.stepVal}>
                {isUpdating
                  ? <ActivityIndicator size="small" color={colors.primary} />
                  : <Text style={styles.stepValText}>{item.quantity}</Text>
                }
              </View>
              <TouchableOpacity
                style={styles.stepBtn}
                onPress={() => handleQty(item.id, item.quantity + 1)}
                disabled={isUpdating}
                hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
              >
                <Text style={styles.stepBtnText}>+</Text>
              </TouchableOpacity>
            </View>

            {/* Subtotal for this item */}
            <Text style={styles.itemSubtotal}>{formatPrice(itemTotal)}</Text>

            {/* Delete */}
            <TouchableOpacity
              style={styles.deleteBtn}
              onPress={() => handleRemove(item.id, item.product?.name ?? '')}
              hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
            >
              <Text style={{ fontSize: 15 }}>🗑️</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    );
  };

  // ── Free shipping progress bar ────────────────────────────────────────────
  const renderShippingBar = () => {
    if (freeShipping) {
      return (
        <View style={styles.shippingBar}>
          <Text style={{ fontSize: 14 }}>🎉</Text>
          <Text style={styles.shippingBarText}>
            <Text style={{ color: colors.success, fontFamily: typography.fontFamily.bold }}>
              You've unlocked Free Shipping!
            </Text>
          </Text>
        </View>
      );
    }
    const pct = Math.min(100, (total / FREE_SHIP_THRESHOLD) * 100);
    return (
      <View style={styles.shippingBar}>
        <Text style={{ fontSize: 14 }}>🚚</Text>
        <View style={{ flex: 1 }}>
          <Text style={styles.shippingBarText}>
            Add <Text style={{ color: colors.primary, fontFamily: typography.fontFamily.bold }}>{formatPrice(amtToFree)}</Text> more for Free Shipping
          </Text>
          <View style={styles.progressTrack}>
            <View style={[styles.progressFill, { width: `${pct}%` as any, backgroundColor: colors.primary }]} />
          </View>
        </View>
      </View>
    );
  };

  // ── Coupon row ────────────────────────────────────────────────────────────
  const renderCoupon = () => (
    <TouchableOpacity
      style={styles.couponRow}
      activeOpacity={0.8}
      onPress={() => navigation.navigate('Coupon')}
    >
      <View style={styles.couponLeft}>
        <View style={styles.couponIcon}><Text style={{ fontSize: 18 }}>🏷️</Text></View>
        <View>
          <Text style={styles.couponTitle}>
            {cart?.coupon_code
              ? `Code: ${cart.coupon_code} applied`
              : 'Apply Coupon / Promo Code'}
          </Text>
          <Text style={styles.couponSub}>
            {cart?.coupon_code
              ? `You saved ${formatPrice(discount)}`
              : 'Save more with vouchers'}
          </Text>
        </View>
      </View>
      <Text style={[styles.couponArrow, { color: colors.primary }]}>›</Text>
    </TouchableOpacity>
  );

  // ── Order summary ─────────────────────────────────────────────────────────
  const renderSummary = () => (
    <View style={styles.summaryCard}>
      <Text style={styles.summaryTitle}>Order Summary</Text>

      <View style={styles.summaryRow}>
        <Text style={styles.summaryLabel}>Subtotal ({itemCount} {itemCount === 1 ? 'item' : 'items'})</Text>
        <Text style={styles.summaryValue}>{formatPrice(subtotal)}</Text>
      </View>

      {savings > 0 && (
        <View style={styles.summaryRow}>
          <Text style={[styles.summaryLabel, { color: colors.success }]}>Discount</Text>
          <Text style={[styles.summaryValue, { color: colors.success }]}>−{formatPrice(savings)}</Text>
        </View>
      )}

      <View style={styles.summaryRow}>
        <Text style={styles.summaryLabel}>Shipping</Text>
        <View style={freeShipping ? styles.freeBadge : styles.paidShipBadge}>
          <Text style={freeShipping ? styles.freeBadgeText : styles.paidShipText}>
            {freeShipping ? 'FREE' : `+${formatPrice(5.99)}`}
          </Text>
        </View>
      </View>

      <View style={styles.summaryRow}>
        <Text style={styles.summaryLabel}>Estimated Tax</Text>
        <Text style={styles.summaryValue}>{formatPrice(total * 0.07)}</Text>
      </View>

      <View style={styles.summaryDivider} />

      <View style={styles.summaryRow}>
        <Text style={styles.totalLabel}>Total</Text>
        <Text style={styles.totalValue}>{formatPrice(total + total * 0.07)}</Text>
      </View>

      {savings > 0 && (
        <View style={styles.savingsBanner}>
          <Text style={styles.savingsBannerText}>🎉 You're saving {formatPrice(savings)} on this order!</Text>
        </View>
      )}

      {/* Trust signals */}
      <View style={styles.trustRow}>
        {[
          { icon: '🔒', label: 'Secure\nCheckout' },
          { icon: '🚚', label: 'Fast\nDelivery' },
          { icon: '↩️', label: '30-Day\nReturns' },
          { icon: '💳', label: 'All Cards\nAccepted' },
        ].map((t, i) => (
          <View key={i} style={styles.trustItem}>
            <Text style={{ fontSize: 18 }}>{t.icon}</Text>
            <Text style={styles.trustLabel}>{t.label}</Text>
          </View>
        ))}
      </View>
    </View>
  );

  // ── List header ───────────────────────────────────────────────────────────
  const renderListHeader = () => (
    <View>
      {renderShippingBar()}
      {/* Select all row */}
      <View style={styles.selectRow}>
        <TouchableOpacity style={styles.selectAllBtn} onPress={toggleSelectAll} activeOpacity={0.7}>
          <View style={[styles.checkboxBox, selectedIds.size === items.length && styles.checkboxBoxActive]}>
            {selectedIds.size === items.length && <Text style={styles.checkboxTick}>✓</Text>}
          </View>
          <Text style={styles.selectAllText}>Select All ({items.length})</Text>
        </TouchableOpacity>
        {selectedIds.size > 0 && (
          <TouchableOpacity
            style={styles.deleteSelectedBtn}
            onPress={() => {
              Alert.alert('Remove Items', `Remove ${selectedIds.size} selected item(s)?`, [
                { text: 'Cancel', style: 'cancel' },
                {
                  text: 'Remove', style: 'destructive', onPress: async () => {
                    for (const id of Array.from(selectedIds)) {
                      await removeFromCart(id);
                    }
                    setSelectedIds(new Set());
                  },
                },
              ]);
            }}
          >
            <Text style={styles.deleteSelectedText}>Remove ({selectedIds.size})</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );

  // ── List footer ───────────────────────────────────────────────────────────
  const renderListFooter = () => (
    <View>
      <View style={{ height: 10 }} />
      {renderCoupon()}
      <View style={{ height: 10 }} />
      {renderSummary()}
      <View style={{ height: 24 }} />
    </View>
  );

  // ── Main render ───────────────────────────────────────────────────────────
  return (
    <View style={styles.root}>
      <StatusBar barStyle="dark-content" backgroundColor={colors.surface} />

      {/* ─ Header ─ */}
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>My Cart</Text>
          {items.length > 0 && (
            <Text style={styles.headerSub}>{itemCount} {itemCount === 1 ? 'item' : 'items'}</Text>
          )}
        </View>
        {items.length > 0 && (
          <TouchableOpacity style={styles.clearAllBtn} onPress={handleClearAll} activeOpacity={0.8}>
            <Text style={styles.clearAllText}>Clear All</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* ─ Items list ─ */}
      <FlatList
        data={items}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        ListHeaderComponent={items.length > 0 ? renderListHeader : undefined}
        ListFooterComponent={items.length > 0 ? renderListFooter : undefined}
        ListEmptyComponent={renderEmpty}
        contentContainerStyle={[styles.listContent, items.length === 0 && { flexGrow: 1 }]}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
        showsVerticalScrollIndicator={false}
        ItemSeparatorComponent={() => <View style={{ height: 10 }} />}
      />

      {/* ─ Sticky checkout bar ─ */}
      {items.length > 0 && (
        <View style={styles.checkoutBar}>
          <View style={styles.checkoutBarTotal}>
            <Text style={styles.checkoutBarLabel}>Total</Text>
            <Text style={styles.checkoutBarAmount}>{formatPrice(total + total * 0.07)}</Text>
          </View>
          <TouchableOpacity
            style={styles.checkoutBtn}
            onPress={() => navigation.navigate('Checkout')}
            activeOpacity={0.88}
          >
            <Text style={styles.checkoutBtnText}>Checkout  →</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
};

// ─── Styles ──────────────────────────────────────────────────────────────────
const makeStyles = (
  colors: AppTheme['colors'],
  typography: AppTheme['typography'],
  borderRadius: AppTheme['borderRadius'],
  shadows: AppTheme['shadows'],
  spacing: AppTheme['spacing'],
) =>
  StyleSheet.create({
    root: { flex: 1, backgroundColor: colors.background },

    // Header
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
      fontSize: 22,
      color: colors.text,
      letterSpacing: -0.3,
    },
    headerSub: {
      fontFamily: typography.fontFamily.regular,
      fontSize: 12,
      color: colors.textMuted,
      marginTop: 1,
    },
    clearAllBtn: {
      paddingHorizontal: 14,
      paddingVertical: 7,
      borderRadius: 10,
      borderWidth: 1.5,
      borderColor: colors.error,
    },
    clearAllText: {
      fontFamily: typography.fontFamily.semiBold,
      fontSize: 13,
      color: colors.error,
    },

    // List
    listContent: { padding: 12, paddingBottom: 24 },

    // Shipping bar
    shippingBar: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: colors.surface,
      borderRadius: 12,
      paddingHorizontal: 14,
      paddingVertical: 12,
      marginBottom: 10,
      gap: 10,
      ...shadows.sm,
    },
    shippingBarText: {
      fontFamily: typography.fontFamily.medium,
      fontSize: 13,
      color: colors.text,
      flex: 1,
    },
    progressTrack: {
      height: 4,
      backgroundColor: colors.border,
      borderRadius: 2,
      marginTop: 6,
      overflow: 'hidden',
    },
    progressFill: { height: '100%', borderRadius: 2 },

    // Select row
    selectRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      backgroundColor: colors.surface,
      borderRadius: 10,
      paddingHorizontal: 14,
      paddingVertical: 10,
      marginBottom: 10,
    },
    selectAllBtn: { flexDirection: 'row', alignItems: 'center', gap: 10 },
    selectAllText: {
      fontFamily: typography.fontFamily.medium,
      fontSize: 14,
      color: colors.text,
    },
    checkboxBox: {
      width: 22,
      height: 22,
      borderRadius: 6,
      borderWidth: 2,
      borderColor: colors.border,
      justifyContent: 'center',
      alignItems: 'center',
    },
    checkboxBoxActive: {
      backgroundColor: colors.primary,
      borderColor: colors.primary,
    },
    checkboxTick: {
      fontFamily: typography.fontFamily.bold,
      fontSize: 13,
      color: '#FFFFFF',
    },
    deleteSelectedBtn: {
      backgroundColor: colors.error + '18',
      paddingHorizontal: 12,
      paddingVertical: 6,
      borderRadius: 8,
    },
    deleteSelectedText: {
      fontFamily: typography.fontFamily.semiBold,
      fontSize: 13,
      color: colors.error,
    },

    // Cart item card
    itemCard: {
      flexDirection: 'row',
      backgroundColor: colors.surface,
      borderRadius: 16,
      padding: 12,
      gap: 12,
      ...shadows.sm,
    },
    itemCardSelected: {
      borderWidth: 2,
      borderColor: colors.primary,
    },
    checkbox: { justifyContent: 'center', paddingRight: 4 },

    // Image
    imgWrap: {
      width: 100,
      height: 100,
      borderRadius: 12,
      overflow: 'hidden',
      backgroundColor: colors.surfaceVariant,
    },
    itemImg: { width: '100%', height: '100%' },
    imgPlaceholder: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    saleChip: {
      position: 'absolute',
      top: 6,
      left: 6,
      backgroundColor: colors.error,
      borderRadius: 5,
      paddingHorizontal: 5,
      paddingVertical: 2,
    },
    saleChipText: {
      fontFamily: typography.fontFamily.bold,
      fontSize: 9,
      color: '#FFFFFF',
    },

    // Info col
    infoCol: { flex: 1, gap: 3 },
    itemBrand: {
      fontFamily: typography.fontFamily.medium,
      fontSize: 11,
      color: colors.textMuted,
      textTransform: 'uppercase',
      letterSpacing: 0.5,
    },
    itemName: {
      fontFamily: typography.fontFamily.semiBold,
      fontSize: 14,
      color: colors.text,
      lineHeight: 19,
    },
    variantChip: {
      alignSelf: 'flex-start',
      backgroundColor: colors.surfaceVariant,
      borderRadius: 6,
      paddingHorizontal: 8,
      paddingVertical: 2,
      marginTop: 1,
    },
    variantText: {
      fontFamily: typography.fontFamily.regular,
      fontSize: 11,
      color: colors.textSecondary,
    },
    stockRow: { flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 1 },
    stockDot: { width: 7, height: 7, borderRadius: 3.5 },
    stockText: {
      fontFamily: typography.fontFamily.regular,
      fontSize: 11,
      color: colors.textSecondary,
    },
    priceRow: { flexDirection: 'row', alignItems: 'baseline', gap: 6, marginTop: 2 },
    itemPrice: {
      fontFamily: typography.fontFamily.bold,
      fontSize: 16,
      color: colors.primary,
    },
    itemOrigPrice: {
      fontFamily: typography.fontFamily.regular,
      fontSize: 12,
      color: colors.textMuted,
      textDecorationLine: 'line-through',
    },

    // Item actions row
    itemActions: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginTop: 6,
    },
    stepper: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: colors.surfaceVariant,
      borderRadius: 10,
      overflow: 'hidden',
    },
    stepBtn: { paddingHorizontal: 10, paddingVertical: 6 },
    stepBtnDim: { opacity: 0.35 },
    stepBtnText: {
      fontFamily: typography.fontFamily.bold,
      fontSize: 17,
      color: colors.text,
    },
    stepVal: { minWidth: 32, alignItems: 'center' },
    stepValText: {
      fontFamily: typography.fontFamily.bold,
      fontSize: 15,
      color: colors.text,
    },
    itemSubtotal: {
      fontFamily: typography.fontFamily.bold,
      fontSize: 14,
      color: colors.text,
    },
    deleteBtn: {
      width: 34,
      height: 34,
      backgroundColor: colors.error + '15',
      borderRadius: 10,
      justifyContent: 'center',
      alignItems: 'center',
    },

    // Coupon row
    couponRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      backgroundColor: colors.surface,
      borderRadius: 14,
      paddingHorizontal: 14,
      paddingVertical: 13,
      ...shadows.sm,
    },
    couponLeft: { flexDirection: 'row', alignItems: 'center', gap: 12, flex: 1 },
    couponIcon: {
      width: 40,
      height: 40,
      borderRadius: 20,
      backgroundColor: '#FFF3E0',
      justifyContent: 'center',
      alignItems: 'center',
    },
    couponTitle: {
      fontFamily: typography.fontFamily.semiBold,
      fontSize: 14,
      color: colors.text,
    },
    couponSub: {
      fontFamily: typography.fontFamily.regular,
      fontSize: 12,
      color: colors.textMuted,
      marginTop: 2,
    },
    couponArrow: {
      fontSize: 22,
      fontFamily: typography.fontFamily.bold,
    },

    // Summary
    summaryCard: {
      backgroundColor: colors.surface,
      borderRadius: 16,
      padding: 16,
      ...shadows.md,
    },
    summaryTitle: {
      fontFamily: typography.fontFamily.bold,
      fontSize: 17,
      color: colors.text,
      marginBottom: 14,
    },
    summaryRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 11,
    },
    summaryLabel: {
      fontFamily: typography.fontFamily.regular,
      fontSize: 14,
      color: colors.textSecondary,
    },
    summaryValue: {
      fontFamily: typography.fontFamily.semiBold,
      fontSize: 14,
      color: colors.text,
    },
    freeBadge: {
      backgroundColor: colors.success + '20',
      borderRadius: 6,
      paddingHorizontal: 9,
      paddingVertical: 3,
    },
    freeBadgeText: {
      fontFamily: typography.fontFamily.bold,
      fontSize: 11,
      color: colors.success,
    },
    paidShipBadge: {
      backgroundColor: colors.surfaceVariant,
      borderRadius: 6,
      paddingHorizontal: 9,
      paddingVertical: 3,
    },
    paidShipText: {
      fontFamily: typography.fontFamily.medium,
      fontSize: 12,
      color: colors.text,
    },
    summaryDivider: {
      height: StyleSheet.hairlineWidth,
      backgroundColor: colors.border,
      marginVertical: 12,
    },
    totalLabel: {
      fontFamily: typography.fontFamily.bold,
      fontSize: 17,
      color: colors.text,
    },
    totalValue: {
      fontFamily: typography.fontFamily.bold,
      fontSize: 22,
      color: colors.primary,
    },
    savingsBanner: {
      backgroundColor: colors.success + '15',
      borderRadius: 10,
      paddingVertical: 10,
      paddingHorizontal: 14,
      marginTop: 10,
      borderLeftWidth: 3,
      borderLeftColor: colors.success,
    },
    savingsBannerText: {
      fontFamily: typography.fontFamily.semiBold,
      fontSize: 13,
      color: colors.success,
    },
    trustRow: {
      flexDirection: 'row',
      justifyContent: 'space-around',
      marginTop: 18,
      paddingTop: 14,
      borderTopWidth: StyleSheet.hairlineWidth,
      borderTopColor: colors.border,
    },
    trustItem: { alignItems: 'center', gap: 4 },
    trustLabel: {
      fontFamily: typography.fontFamily.regular,
      fontSize: 10,
      color: colors.textMuted,
      textAlign: 'center',
      lineHeight: 13,
    },

    // Sticky checkout bar
    checkoutBar: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: colors.surface,
      paddingHorizontal: 16,
      paddingVertical: 12,
      paddingBottom: Platform.OS === 'ios' ? 28 : 14,
      borderTopWidth: StyleSheet.hairlineWidth,
      borderTopColor: colors.border,
      gap: 12,
      ...shadows.lg,
    },
    checkoutBarTotal: { flex: 1 },
    checkoutBarLabel: {
      fontFamily: typography.fontFamily.regular,
      fontSize: 12,
      color: colors.textMuted,
    },
    checkoutBarAmount: {
      fontFamily: typography.fontFamily.bold,
      fontSize: 20,
      color: colors.text,
    },
    checkoutBtn: {
      flex: 1.4,
      backgroundColor: colors.primary,
      borderRadius: 14,
      paddingVertical: 15,
      alignItems: 'center',
    },
    checkoutBtnText: {
      fontFamily: typography.fontFamily.bold,
      fontSize: 16,
      color: '#FFFFFF',
      letterSpacing: 0.2,
    },

    // Empty state
    emptyWrap: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      paddingHorizontal: 40,
      paddingVertical: 60,
    },
    emptyIconCircle: {
      width: 140,
      height: 140,
      borderRadius: 70,
      backgroundColor: colors.surfaceVariant,
      justifyContent: 'center',
      alignItems: 'center',
      marginBottom: 24,
    },
    emptyTitle: {
      fontFamily: typography.fontFamily.bold,
      fontSize: 22,
      color: colors.text,
      textAlign: 'center',
      marginBottom: 10,
    },
    emptySub: {
      fontFamily: typography.fontFamily.regular,
      fontSize: 14,
      color: colors.textSecondary,
      textAlign: 'center',
      lineHeight: 21,
      marginBottom: 32,
    },
    emptyShopBtn: {
      width: '100%',
      backgroundColor: colors.primary,
      borderRadius: 14,
      paddingVertical: 15,
      alignItems: 'center',
      marginBottom: 12,
    },
    emptyShopBtnText: {
      fontFamily: typography.fontFamily.bold,
      fontSize: 16,
      color: '#FFFFFF',
    },
    emptyHomeBtn: {
      width: '100%',
      borderWidth: 1.5,
      borderColor: colors.border,
      borderRadius: 14,
      paddingVertical: 13,
      alignItems: 'center',
    },
    emptyHomeBtnText: {
      fontFamily: typography.fontFamily.semiBold,
      fontSize: 15,
      color: colors.textSecondary,
    },
  });

export default CartScreen;