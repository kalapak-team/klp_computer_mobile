import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Image,
  RefreshControl,
  ActivityIndicator,
  Platform,
  StatusBar,
  Animated,
  Dimensions,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { OrdersStackParamList } from '../../navigation/types';
import { useTheme } from '../../hooks/useTheme';
import { useOrders } from '../../hooks/useOrders';
import { Order } from '../../types/order';
import { formatPrice } from '../../utils/formatPrice';
import { AppTheme } from '../../theme/lightTheme';

type Props = NativeStackScreenProps<OrdersStackParamList, 'OrderList'>;

const { width: SW } = Dimensions.get('window');

// ─── Status config ────────────────────────────────────────────────────────────
const STATUS_CFG: Record<string, { label: string; color: string; bg: string; icon: string; step: number }> = {
  pending:    { label: 'Pending',    color: '#F59E0B', bg: '#FEF3C7', icon: '⏳', step: 0 },
  confirmed:  { label: 'Confirmed',  color: '#6366F1', bg: '#EDE9FE', icon: '✅', step: 1 },
  processing: { label: 'Processing', color: '#0EA5E9', bg: '#E0F2FE', icon: '⚙️', step: 1 },
  shipped:    { label: 'Shipped',    color: '#1A73E8', bg: '#DBEAFE', icon: '🚚', step: 2 },
  delivered:  { label: 'Delivered',  color: '#16A34A', bg: '#DCFCE7', icon: '✅', step: 3 },
  cancelled:  { label: 'Cancelled',  color: '#DC2626', bg: '#FEE2E2', icon: '✕',  step: -1 },
  refunded:   { label: 'Refunded',   color: '#9333EA', bg: '#F3E8FF', icon: '↩',  step: -1 },
};

const PAYMENT_CFG: Record<string, { label: string; icon: string }> = {
  cash_on_delivery: { label: 'Cash on Delivery', icon: '💵' },
  credit_card:      { label: 'Credit Card',       icon: '💳' },
  bank_transfer:    { label: 'Bank Transfer',     icon: '🏦' },
  e_wallet:         { label: 'E-Wallet',          icon: '📱' },
};

const TABS = [
  { key: '',           label: 'All',        icon: '📋' },
  { key: 'pending',    label: 'Pending',    icon: '⏳' },
  { key: 'processing', label: 'Processing', icon: '⚙️' },
  { key: 'shipped',    label: 'Shipped',    icon: '🚚' },
  { key: 'delivered',  label: 'Delivered',  icon: '✅' },
  { key: 'cancelled',  label: 'Cancelled',  icon: '✕'  },
];

const TRACK_STEPS = ['Ordered', 'Processing', 'Shipped', 'Delivered'];

// ─── Skeleton ─────────────────────────────────────────────────────────────────
const Skel: React.FC<{ w: number | string; h: number; r?: number; mb?: number }> = ({ w, h, r = 8, mb = 0 }) => {
  const anim = useRef(new Animated.Value(0.4)).current;
  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(anim, { toValue: 1, duration: 700, useNativeDriver: true }),
        Animated.timing(anim, { toValue: 0.4, duration: 700, useNativeDriver: true }),
      ]),
    ).start();
  }, []);
  return <Animated.View style={{ width: w as any, height: h, borderRadius: r, backgroundColor: '#E5E7EB', opacity: anim, marginBottom: mb }} />;
};

const SkeletonCard: React.FC = () => (
  <View style={{ backgroundColor: '#fff', borderRadius: 16, padding: 16, marginBottom: 12 }}>
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12 }}>
      <Skel w={120} h={14} r={6} />
      <Skel w={80} h={24} r={12} />
    </View>
    <View style={{ flexDirection: 'row', gap: 10 }}>
      <Skel w={70} h={70} r={10} />
      <View style={{ flex: 1, gap: 8 }}>
        <Skel w="85%" h={13} r={5} mb={4} />
        <Skel w="55%" h={11} r={5} mb={4} />
        <Skel w="40%" h={18} r={5} />
      </View>
    </View>
    <View style={{ flexDirection: 'row', gap: 8, marginTop: 14 }}>
      <Skel w={100} h={36} r={10} />
      <Skel w={100} h={36} r={10} />
    </View>
  </View>
);

// ─── Main ─────────────────────────────────────────────────────────────────────
const OrderListScreen: React.FC<Props> = ({ navigation }) => {
  const theme = useTheme() as { theme: AppTheme };
  const { colors, typography, borderRadius, shadows } = theme.theme;
  const { orders, isLoading, fetchOrders } = useOrders();

  const [activeTab, setActiveTab] = useState('');
  const [refreshing, setRefreshing] = useState(false);

  const styles = makeStyles(colors, typography, borderRadius, shadows);

  useEffect(() => {
    fetchOrders(activeTab ? { status: activeTab } : undefined);
  }, [fetchOrders, activeTab]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await fetchOrders(activeTab ? { status: activeTab } : undefined);
    setRefreshing(false);
  }, [fetchOrders, activeTab]);

  // ── Order progress track ──────────────────────────────────────────────────
  const renderTrackBar = (status: string) => {
    const cfg = STATUS_CFG[status];
    if (!cfg || cfg.step < 0) return null;
    return (
      <View style={styles.trackWrap}>
        {TRACK_STEPS.map((step, i) => {
          const done = i <= cfg.step;
          const active = i === cfg.step;
          return (
            <View key={step} style={styles.trackStep}>
              <View style={[styles.trackDot, done && styles.trackDotDone, active && styles.trackDotActive]}>
                {done && !active && <Text style={{ fontSize: 9, color: '#fff' }}>✓</Text>}
                {active && <View style={styles.trackDotInner} />}
              </View>
              <Text style={[styles.trackLabel, done && styles.trackLabelDone]}>{step}</Text>
              {i < TRACK_STEPS.length - 1 && (
                <View style={[styles.trackLine, done && i < cfg.step && styles.trackLineDone]} />
              )}
            </View>
          );
        })}
      </View>
    );
  };

  // ── Single order card ─────────────────────────────────────────────────────
  const renderOrder = ({ item }: { item: Order }) => {
    const cfg = STATUS_CFG[item.status] ?? { label: item.status, color: '#6B7280', bg: '#F3F4F6', icon: '📦', step: 0 };
    const payCfg = PAYMENT_CFG[item.payment_method] ?? { label: item.payment_method, icon: '💳' };
    const images = item.items
      ?.slice(0, 3)
      .map((it) => it.product_image ?? it.product?.images?.[0]?.image_url)
      .filter(Boolean) as string[];
    const extraCount = (item.items?.length ?? 0) - 3;
    const itemCount = item.items?.reduce((s, it) => s + it.quantity, 0) ?? 0;
    const isActive = cfg.step >= 0 && item.status !== 'delivered';
    const isPending = item.status === 'pending';
    const isDelivered = item.status === 'delivered';

    return (
      <TouchableOpacity
        style={styles.orderCard}
        onPress={() => navigation.navigate('OrderDetail', { id: item.id })}
        activeOpacity={0.88}
      >
        {/* ─ Card header ─ */}
        <View style={styles.cardHeader}>
          <View>
            <Text style={styles.orderNum}>#{item.order_number}</Text>
            <Text style={styles.orderDate}>{formatDate(item.created_at)}</Text>
          </View>
          <View style={[styles.statusBadge, { backgroundColor: cfg.bg }]}>
            <Text style={styles.statusIcon}>{cfg.icon}</Text>
            <Text style={[styles.statusText, { color: cfg.color }]}>{cfg.label}</Text>
          </View>
        </View>

        {/* ─ Product images + info ─ */}
        <View style={styles.cardBody}>
          <View style={styles.imgStack}>
            {images.length > 0 ? (
              images.map((url, i) => (
                <View key={i} style={[styles.imgBox, { zIndex: images.length - i, marginLeft: i > 0 ? -16 : 0 }]}>
                  <Image source={{ uri: url }} style={styles.productImg} resizeMode="cover" />
                </View>
              ))
            ) : (
              <View style={[styles.imgBox, styles.imgPlaceholder]}>
                <Text style={{ fontSize: 28 }}>📦</Text>
              </View>
            )}
            {extraCount > 0 && (
              <View style={[styles.imgBox, styles.extraBadge]}>
                <Text style={styles.extraText}>+{extraCount}</Text>
              </View>
            )}
          </View>

          <View style={styles.orderMeta}>
            <Text style={styles.itemNames} numberOfLines={2}>
              {item.items?.map((it) => it.product_name).join(' · ')}
            </Text>
            <Text style={styles.itemCount}>{itemCount} {itemCount === 1 ? 'item' : 'items'}</Text>
            <View style={styles.payRow}>
              <Text style={styles.payIcon}>{payCfg.icon}</Text>
              <Text style={styles.payLabel}>{payCfg.label}</Text>
              {item.payment_status === 'paid' && (
                <View style={styles.paidChip}><Text style={styles.paidChipText}>Paid</Text></View>
              )}
            </View>
          </View>

          {/* Total */}
          <View style={styles.totalCol}>
            <Text style={styles.totalLabel}>Total</Text>
            <Text style={styles.totalVal}>{formatPrice(item.total)}</Text>
          </View>
        </View>

        {/* ─ Progress tracker (for active orders) ─ */}
        {isActive && renderTrackBar(item.status)}

        {/* ─ Divider ─ */}
        <View style={styles.cardDivider} />

        {/* ─ Action buttons ─ */}
        <View style={styles.cardActions}>
          <TouchableOpacity
            style={styles.actionBtnOutline}
            onPress={() => navigation.navigate('OrderDetail', { id: item.id })}
            activeOpacity={0.8}
          >
            <Text style={[styles.actionBtnOutlineText, { color: colors.primary }]}>View Details</Text>
          </TouchableOpacity>

          {isActive && (
            <TouchableOpacity
              style={[styles.actionBtnSolid, { backgroundColor: colors.primary }]}
              onPress={() => navigation.navigate('OrderTracking', { id: item.id })}
              activeOpacity={0.85}
            >
              <Text style={styles.actionBtnSolidText}>Track Order</Text>
            </TouchableOpacity>
          )}

          {isDelivered && (
            <TouchableOpacity
              style={[styles.actionBtnSolid, { backgroundColor: colors.success ?? '#16A34A' }]}
              onPress={() => navigation.navigate('OrderDetail', { id: item.id })}
              activeOpacity={0.85}
            >
              <Text style={styles.actionBtnSolidText}>Leave Review</Text>
            </TouchableOpacity>
          )}

          {isPending && (
            <TouchableOpacity
              style={[styles.actionBtnSolid, { backgroundColor: colors.error }]}
              activeOpacity={0.85}
              onPress={() => navigation.navigate('OrderDetail', { id: item.id })}
            >
              <Text style={styles.actionBtnSolidText}>Cancel Order</Text>
            </TouchableOpacity>
          )}
        </View>
      </TouchableOpacity>
    );
  };

  // ── Empty state ───────────────────────────────────────────────────────────
  const renderEmpty = () => {
    const tab = TABS.find((t) => t.key === activeTab);
    const emptyMsg: Record<string, { title: string; sub: string }> = {
      '':          { title: 'No orders yet',        sub: 'Place your first order and it will show up here.' },
      pending:     { title: 'No pending orders',    sub: 'You have no orders waiting for confirmation.' },
      processing:  { title: 'Nothing in progress',  sub: 'No orders are currently being processed.' },
      shipped:     { title: 'Nothing on the way',   sub: 'No orders are currently in transit.' },
      delivered:   { title: 'No delivered orders',  sub: 'Delivered orders will appear here.' },
      cancelled:   { title: 'No cancelled orders',  sub: 'You haven\'t cancelled any orders.' },
    };
    const msg = emptyMsg[activeTab] ?? emptyMsg[''];
    return (
      <View style={styles.emptyWrap}>
        <View style={styles.emptyIconCircle}>
          <Text style={{ fontSize: 60 }}>{tab?.icon ?? '📋'}</Text>
        </View>
        <Text style={styles.emptyTitle}>{msg.title}</Text>
        <Text style={styles.emptySub}>{msg.sub}</Text>
        <TouchableOpacity
          style={[styles.emptyBtn, { backgroundColor: colors.primary }]}
          onPress={() => (navigation as any).getParent?.()?.navigate('ShopTab')}
          activeOpacity={0.85}
        >
          <Text style={styles.emptyBtnText}>Browse Products</Text>
        </TouchableOpacity>
      </View>
    );
  };

  // ── Header summary strip ──────────────────────────────────────────────────
  const totalOrders = orders.length;
  const activeOrders = orders.filter((o) => ['pending', 'processing', 'shipped'].includes(o.status)).length;

  // ── Render ────────────────────────────────────────────────────────────────
  return (
    <View style={styles.root}>
      <StatusBar barStyle="dark-content" backgroundColor={colors.surface} />

      {/* ─ Header ─ */}
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>My Orders</Text>
          {totalOrders > 0 && (
            <Text style={styles.headerSub}>
              {totalOrders} total · {activeOrders} active
            </Text>
          )}
        </View>
        <View style={styles.headerIcon}>
          <Text style={{ fontSize: 22 }}>📦</Text>
        </View>
      </View>

      {/* ─ Status tabs ─ */}
      <View style={styles.tabsWrap}>
        <FlatList
          data={TABS}
          horizontal
          showsHorizontalScrollIndicator={false}
          keyExtractor={(t) => t.key}
          contentContainerStyle={{ paddingHorizontal: 12, gap: 8, paddingVertical: 10 }}
          renderItem={({ item: tab }) => {
            const active = activeTab === tab.key;
            const tabCount = tab.key === ''
              ? orders.length
              : orders.filter((o) => o.status === tab.key).length;
            return (
              <TouchableOpacity
                style={[styles.tabPill, active && styles.tabPillActive]}
                onPress={() => setActiveTab(tab.key)}
                activeOpacity={0.75}
              >
                <Text style={styles.tabIcon}>{tab.icon}</Text>
                <Text style={[styles.tabLabel, active && styles.tabLabelActive]}>{tab.label}</Text>
                {!isLoading && tabCount > 0 && (
                  <View style={[styles.tabBadge, active && styles.tabBadgeActive]}>
                    <Text style={[styles.tabBadgeText, active && styles.tabBadgeTextActive]}>{tabCount}</Text>
                  </View>
                )}
              </TouchableOpacity>
            );
          }}
        />
      </View>

      {/* ─ List ─ */}
      {isLoading && orders.length === 0 ? (
        <FlatList
          data={[1, 2, 3]}
          keyExtractor={(i) => String(i)}
          renderItem={() => <SkeletonCard />}
          contentContainerStyle={{ padding: 16 }}
          scrollEnabled={false}
        />
      ) : (
        <FlatList
          data={orders}
          keyExtractor={(item) => item.id}
          renderItem={renderOrder}
          ListEmptyComponent={renderEmpty}
          contentContainerStyle={[styles.list, orders.length === 0 && { flexGrow: 1 }]}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
          showsVerticalScrollIndicator={false}
        />
      )}
    </View>
  );
};

// ─── Helpers ──────────────────────────────────────────────────────────────────
function formatDate(iso: string): string {
  try {
    const d = new Date(iso);
    return d.toLocaleDateString('en-US', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
  } catch {
    return iso;
  }
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const makeStyles = (
  colors: AppTheme['colors'],
  typography: AppTheme['typography'],
  borderRadius: AppTheme['borderRadius'],
  shadows: AppTheme['shadows'],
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
      marginTop: 2,
    },
    headerIcon: {
      width: 44,
      height: 44,
      borderRadius: 22,
      backgroundColor: colors.surfaceVariant,
      justifyContent: 'center',
      alignItems: 'center',
    },

    // Tabs
    tabsWrap: {
      backgroundColor: colors.surface,
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: colors.border,
    },
    tabPill: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 5,
      paddingHorizontal: 13,
      paddingVertical: 7,
      borderRadius: 999,
      borderWidth: 1.5,
      borderColor: colors.border,
      backgroundColor: colors.background,
    },
    tabPillActive: {
      backgroundColor: colors.primary,
      borderColor: colors.primary,
    },
    tabIcon: { fontSize: 13 },
    tabLabel: {
      fontFamily: typography.fontFamily.semiBold,
      fontSize: 13,
      color: colors.textSecondary,
    },
    tabLabelActive: { color: '#FFFFFF' },
    tabBadge: {
      minWidth: 18,
      height: 18,
      borderRadius: 9,
      backgroundColor: colors.border,
      justifyContent: 'center',
      alignItems: 'center',
      paddingHorizontal: 4,
    },
    tabBadgeActive: { backgroundColor: 'rgba(255,255,255,0.3)' },
    tabBadgeText: {
      fontFamily: typography.fontFamily.bold,
      fontSize: 10,
      color: colors.textSecondary,
    },
    tabBadgeTextActive: { color: '#FFFFFF' },

    // List
    list: { padding: 14, paddingBottom: 30 },

    // Order card
    orderCard: {
      backgroundColor: colors.surface,
      borderRadius: 18,
      padding: 15,
      marginBottom: 12,
      ...shadows.md,
    },

    // Card header
    cardHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'flex-start',
      marginBottom: 12,
    },
    orderNum: {
      fontFamily: typography.fontFamily.bold,
      fontSize: 15,
      color: colors.text,
    },
    orderDate: {
      fontFamily: typography.fontFamily.regular,
      fontSize: 11,
      color: colors.textMuted,
      marginTop: 2,
    },
    statusBadge: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 5,
      paddingHorizontal: 10,
      paddingVertical: 5,
      borderRadius: 999,
    },
    statusIcon: { fontSize: 12 },
    statusText: {
      fontFamily: typography.fontFamily.bold,
      fontSize: 12,
    },

    // Card body
    cardBody: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      gap: 10,
      marginBottom: 12,
    },
    imgStack: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    imgBox: {
      width: 68,
      height: 68,
      borderRadius: 10,
      overflow: 'hidden',
      backgroundColor: colors.surfaceVariant,
      borderWidth: 2,
      borderColor: colors.surface,
    },
    imgPlaceholder: {
      justifyContent: 'center',
      alignItems: 'center',
    },
    productImg: { width: '100%', height: '100%' },
    extraBadge: {
      justifyContent: 'center',
      alignItems: 'center',
      backgroundColor: colors.surfaceVariant,
      marginLeft: -16,
      zIndex: 0,
    },
    extraText: {
      fontFamily: typography.fontFamily.bold,
      fontSize: 12,
      color: colors.textSecondary,
    },
    orderMeta: { flex: 1, gap: 4 },
    itemNames: {
      fontFamily: typography.fontFamily.semiBold,
      fontSize: 13,
      color: colors.text,
      lineHeight: 18,
    },
    itemCount: {
      fontFamily: typography.fontFamily.regular,
      fontSize: 12,
      color: colors.textMuted,
    },
    payRow: { flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 2 },
    payIcon: { fontSize: 13 },
    payLabel: {
      fontFamily: typography.fontFamily.regular,
      fontSize: 12,
      color: colors.textSecondary,
    },
    paidChip: {
      backgroundColor: '#DCFCE7',
      borderRadius: 6,
      paddingHorizontal: 6,
      paddingVertical: 1,
    },
    paidChipText: {
      fontFamily: typography.fontFamily.bold,
      fontSize: 10,
      color: '#16A34A',
    },
    totalCol: { alignItems: 'flex-end' },
    totalLabel: {
      fontFamily: typography.fontFamily.regular,
      fontSize: 11,
      color: colors.textMuted,
    },
    totalVal: {
      fontFamily: typography.fontFamily.bold,
      fontSize: 17,
      color: colors.primary,
      marginTop: 2,
    },

    // Progress track
    trackWrap: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      justifyContent: 'space-between',
      marginBottom: 12,
      paddingHorizontal: 4,
    },
    trackStep: {
      alignItems: 'center',
      flex: 1,
      position: 'relative',
    },
    trackDot: {
      width: 22,
      height: 22,
      borderRadius: 11,
      backgroundColor: colors.border,
      justifyContent: 'center',
      alignItems: 'center',
      marginBottom: 4,
    },
    trackDotDone: { backgroundColor: colors.primary },
    trackDotActive: {
      backgroundColor: colors.primary,
      borderWidth: 3,
      borderColor: colors.primary + '40',
    },
    trackDotInner: {
      width: 8,
      height: 8,
      borderRadius: 4,
      backgroundColor: '#FFFFFF',
    },
    trackLine: {
      position: 'absolute',
      top: 11,
      left: '50%',
      right: '-50%',
      height: 2,
      backgroundColor: colors.border,
      zIndex: -1,
    },
    trackLineDone: { backgroundColor: colors.primary },
    trackLabel: {
      fontFamily: typography.fontFamily.regular,
      fontSize: 10,
      color: colors.textMuted,
      textAlign: 'center',
    },
    trackLabelDone: {
      color: colors.primary,
      fontFamily: typography.fontFamily.semiBold,
    },

    // Card footer
    cardDivider: {
      height: StyleSheet.hairlineWidth,
      backgroundColor: colors.border,
      marginBottom: 12,
    },
    cardActions: {
      flexDirection: 'row',
      gap: 8,
    },
    actionBtnOutline: {
      flex: 1,
      paddingVertical: 9,
      borderRadius: 10,
      borderWidth: 1.5,
      borderColor: colors.border,
      alignItems: 'center',
    },
    actionBtnOutlineText: {
      fontFamily: typography.fontFamily.semiBold,
      fontSize: 13,
    },
    actionBtnSolid: {
      flex: 1,
      paddingVertical: 9,
      borderRadius: 10,
      alignItems: 'center',
    },
    actionBtnSolidText: {
      fontFamily: typography.fontFamily.bold,
      fontSize: 13,
      color: '#FFFFFF',
    },

    // Empty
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
      fontSize: 20,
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
      marginBottom: 28,
    },
    emptyBtn: {
      borderRadius: 14,
      paddingVertical: 14,
      paddingHorizontal: 40,
      alignItems: 'center',
    },
    emptyBtnText: {
      fontFamily: typography.fontFamily.bold,
      fontSize: 15,
      color: '#FFFFFF',
    },
  });

export default OrderListScreen;