import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  Linking,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useTranslation } from 'react-i18next';
import { OrdersStackParamList } from '../../navigation/types';
import { useTheme } from '../../hooks/useTheme';
import { Order, OrderItem } from '../../types/order';
import { orderService } from '../../api/services/orderService';
import { formatPrice } from '../../utils/formatPrice';
import { AppTheme } from '../../theme/lightTheme';

type Props = NativeStackScreenProps<OrdersStackParamList, 'OrderDetail'>;

const STATUS_COLORS: Record<string, string> = {
  pending: '#FFC107',
  processing: '#17A2B8',
  shipped: '#1A73E8',
  delivered: '#28A745',
  cancelled: '#DC3545',
  confirmed: '#6F42C1',
};

const OrderDetailScreen: React.FC<Props> = ({ route, navigation }) => {
  const { id } = route.params;
  const { t } = useTranslation();
  const theme = useTheme() as { theme: AppTheme };
  const { colors, typography, spacing, borderRadius } = theme.theme;

  const [order, setOrder] = useState<Order | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isCancelling, setIsCancelling] = useState(false);

  useEffect(() => {
    const fetchOrder = async () => {
      try {
        const response = await orderService.getOrderById(id);
        setOrder(response.data.data);
      } catch {
        Alert.alert(t('common.error'), t('order.loadError', { defaultValue: 'Failed to load order' }));
      } finally {
        setIsLoading(false);
      }
    };
    fetchOrder();
  }, [id, t]);

  const handleCancelOrder = () => {
    Alert.alert(
      t('order.cancelTitle', { defaultValue: 'Cancel Order' }),
      t('order.cancelMessage', { defaultValue: 'Are you sure you want to cancel this order?' }),
      [
        { text: t('common.no', { defaultValue: 'No' }), style: 'cancel' },
        {
          text: t('common.yes', { defaultValue: 'Yes' }),
          style: 'destructive',
          onPress: async () => {
            setIsCancelling(true);
            try {
              await orderService.cancelOrder(id);
              const response = await orderService.getOrderById(id);
              setOrder(response.data.data);
            } catch (err: any) {
              Alert.alert(t('common.error'), err?.response?.data?.message || t('order.cancelError', { defaultValue: 'Failed to cancel order' }));
            } finally {
              setIsCancelling(false);
            }
          },
        },
      ],
    );
  };

  if (isLoading) {
    return (
      <View style={[styles.centered, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  if (!order) return null;

  const statusColor = STATUS_COLORS[order.status] || colors.textSecondary;
  const canCancel = ['pending', 'confirmed'].includes(order.status);

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={[styles.section, { backgroundColor: colors.surface, borderRadius: borderRadius.lg, borderColor: colors.border }]}>
          <View style={styles.headerRow}>
            <View>
              <Text style={[styles.orderNumber, { color: colors.text, ...typography.h3 }]}>#{order.order_number}</Text>
              <Text style={[styles.orderDate, { color: colors.textSecondary, ...typography.caption }]}>
                {new Date(order.created_at).toLocaleString()}
              </Text>
            </View>
            <View style={[styles.statusBadge, { backgroundColor: statusColor + '20', borderRadius: borderRadius.md }]}>
              <Text style={[styles.statusText, { color: statusColor, ...typography.body }]}>
                {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
              </Text>
            </View>
          </View>
          {order.status === 'shipped' && (
            <TouchableOpacity
              style={[styles.trackBtn, { borderColor: colors.primary, borderRadius: borderRadius.md }]}
              onPress={() => navigation.navigate('OrderTracking', { id: order.id })}
            >
              <Text style={[styles.trackBtnText, { color: colors.primary, ...typography.button }]}>
                📍 {t('order.trackOrder', { defaultValue: 'Track Order' })}
              </Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Items */}
        <View style={[styles.section, { backgroundColor: colors.surface, borderRadius: borderRadius.lg, borderColor: colors.border }]}>
          <Text style={[styles.sectionTitle, { color: colors.text, ...typography.subtitle }]}>
            {t('order.items', { defaultValue: 'Items' })} ({order.items?.length ?? 0})
          </Text>
          {order.items?.map((item: OrderItem) => (
            <View key={item.id} style={[styles.itemRow, { borderColor: colors.border }]}>
              <Image
                source={{ uri: item.product_image || item.product?.images?.[0]?.image_url }}
                style={[styles.itemImage, { borderRadius: borderRadius.sm }]}
              />
              <View style={styles.itemInfo}>
                <Text style={[styles.itemName, { color: colors.text, ...typography.body }]} numberOfLines={2}>
                  {item.product_name}
                </Text>
                {item.variant_name && (
                  <Text style={[styles.variantText, { color: colors.textSecondary, ...typography.caption }]}>{item.variant_name}</Text>
                )}
                <View style={styles.itemPriceRow}>
                  <Text style={[styles.itemQty, { color: colors.textSecondary, ...typography.caption }]}>x{item.quantity}</Text>
                  <Text style={[styles.itemPrice, { color: colors.text, ...typography.body }]}>{formatPrice(item.total_price)}</Text>
                </View>
              </View>
            </View>
          ))}
        </View>

        {/* Delivery Address */}
        <View style={[styles.section, { backgroundColor: colors.surface, borderRadius: borderRadius.lg, borderColor: colors.border }]}>
          <Text style={[styles.sectionTitle, { color: colors.text, ...typography.subtitle }]}>
            {t('order.deliveryAddress', { defaultValue: 'Delivery Address' })}
          </Text>
          <Text style={[styles.addressName, { color: colors.text, ...typography.body }]}>{order.shipping_address?.name}</Text>
          <Text style={[styles.addressDetail, { color: colors.textSecondary, ...typography.caption }]}>{order.shipping_address?.phone}</Text>
          <Text style={[styles.addressDetail, { color: colors.textSecondary, ...typography.caption }]}>
            {order.shipping_address?.address_line}, {order.shipping_address?.city}
            {order.shipping_address?.state ? `, ${order.shipping_address.state}` : ''}
          </Text>
        </View>

        {/* Payment */}
        <View style={[styles.section, { backgroundColor: colors.surface, borderRadius: borderRadius.lg, borderColor: colors.border }]}>
          <Text style={[styles.sectionTitle, { color: colors.text, ...typography.subtitle }]}>
            {t('order.payment', { defaultValue: 'Payment' })}
          </Text>
          <View style={styles.paymentRow}>
            <Text style={[styles.paymentLabel, { color: colors.textSecondary, ...typography.body }]}>
              {t('order.method', { defaultValue: 'Method' })}
            </Text>
            <Text style={[styles.paymentValue, { color: colors.text, ...typography.body }]}>
              {order.payment_method?.toUpperCase()}
            </Text>
          </View>
          <View style={styles.paymentRow}>
            <Text style={[styles.paymentLabel, { color: colors.textSecondary, ...typography.body }]}>
              {t('order.paymentStatus', { defaultValue: 'Status' })}
            </Text>
            <Text style={[styles.paymentValue, { color: order.payment_status === 'paid' ? colors.success : colors.warning, ...typography.body }]}>
              {order.payment_status?.charAt(0).toUpperCase() + order.payment_status?.slice(1)}
            </Text>
          </View>
        </View>

        {/* Order Summary */}
        <View style={[styles.section, { backgroundColor: colors.surface, borderRadius: borderRadius.lg, borderColor: colors.border }]}>
          <Text style={[styles.sectionTitle, { color: colors.text, ...typography.subtitle }]}>
            {t('order.summary', { defaultValue: 'Order Summary' })}
          </Text>
          <View style={styles.summaryRow}>
            <Text style={{ color: colors.textSecondary }}>{t('cart.subtotal', { defaultValue: 'Subtotal' })}</Text>
            <Text style={{ color: colors.text }}>{formatPrice(order.subtotal)}</Text>
          </View>
          {order.discount > 0 && (
            <View style={styles.summaryRow}>
              <Text style={{ color: colors.success }}>{t('cart.discount', { defaultValue: 'Discount' })}</Text>
              <Text style={{ color: colors.success }}>-{formatPrice(order.discount)}</Text>
            </View>
          )}
          <View style={styles.summaryRow}>
            <Text style={{ color: colors.textSecondary }}>{t('cart.shipping', { defaultValue: 'Shipping' })}</Text>
            <Text style={{ color: colors.text }}>{formatPrice(order.shipping_fee)}</Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={{ color: colors.textSecondary }}>{t('checkout.tax', { defaultValue: 'Tax' })}</Text>
            <Text style={{ color: colors.text }}>{formatPrice(order.tax)}</Text>
          </View>
          <View style={[styles.divider, { backgroundColor: colors.border }]} />
          <View style={styles.summaryRow}>
            <Text style={[styles.totalLabel, { color: colors.text, ...typography.subtitle }]}>{t('cart.total', { defaultValue: 'Total' })}</Text>
            <Text style={[styles.totalValue, { color: colors.primary, ...typography.h3 }]}>{formatPrice(order.total)}</Text>
          </View>
        </View>

        {/* Timestamps */}
        <View style={[styles.section, { backgroundColor: colors.surface, borderRadius: borderRadius.lg, borderColor: colors.border }]}>
          <Text style={[styles.sectionTitle, { color: colors.text, ...typography.subtitle }]}>
            {t('order.timeline', { defaultValue: 'Timeline' })}
          </Text>
          <View style={styles.timelineRow}>
            <Text style={[styles.timelineLabel, { color: colors.textSecondary }]}>{t('order.ordered', { defaultValue: 'Ordered' })}</Text>
            <Text style={[styles.timelineValue, { color: colors.text }]}>{new Date(order.created_at).toLocaleString()}</Text>
          </View>
          {order.updated_at && order.updated_at !== order.created_at && (
            <View style={styles.timelineRow}>
              <Text style={[styles.timelineLabel, { color: colors.textSecondary }]}>{t('order.updated', { defaultValue: 'Updated' })}</Text>
              <Text style={[styles.timelineValue, { color: colors.text }]}>{new Date(order.updated_at).toLocaleString()}</Text>
            </View>
          )}
        </View>

        {/* Cancel Button */}
        {canCancel && (
          <TouchableOpacity
            style={[styles.cancelBtn, { borderColor: colors.error, borderRadius: borderRadius.lg }]}
            onPress={handleCancelOrder}
            disabled={isCancelling}
          >
            {isCancelling ? (
              <ActivityIndicator color={colors.error} />
            ) : (
              <Text style={[styles.cancelBtnText, { color: colors.error, ...typography.button }]}>
                {t('order.cancelOrder', { defaultValue: 'Cancel Order' })}
              </Text>
            )}
          </TouchableOpacity>
        )}

        {/* Contact Support */}
        <TouchableOpacity
          style={styles.supportLink}
          onPress={() => Linking.openURL('mailto:support@klpcomputer.com')}
        >
          <Text style={[styles.supportText, { color: colors.primary, ...typography.body }]}>
            📧 {t('order.contactSupport', { defaultValue: 'Contact Support' })}
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  scrollContent: { padding: 16 },
  section: { padding: 16, marginBottom: 12, borderWidth: 1 },
  sectionTitle: { fontWeight: '700', marginBottom: 12 },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  orderNumber: { fontWeight: '700' },
  orderDate: { marginTop: 4 },
  statusBadge: { paddingHorizontal: 12, paddingVertical: 6 },
  statusText: { fontWeight: '700' },
  trackBtn: { marginTop: 12, paddingVertical: 10, alignItems: 'center', borderWidth: 1 },
  trackBtnText: { fontWeight: '600' },
  itemRow: { flexDirection: 'row', paddingVertical: 10, borderBottomWidth: 1 },
  itemImage: { width: 56, height: 56, resizeMode: 'cover', marginRight: 12 },
  itemInfo: { flex: 1 },
  itemName: { marginBottom: 2 },
  variantText: { marginBottom: 4 },
  itemPriceRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  itemQty: {},
  itemPrice: { fontWeight: '600' },
  addressName: { fontWeight: '600', marginBottom: 4 },
  addressDetail: { marginBottom: 2 },
  paymentRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 },
  paymentLabel: {},
  paymentValue: { fontWeight: '600' },
  summaryRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 },
  divider: { height: 1, marginVertical: 8 },
  totalLabel: { fontWeight: '700' },
  totalValue: { fontWeight: '700' },
  timelineRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 },
  timelineLabel: {},
  timelineValue: { fontWeight: '500' },
  cancelBtn: { paddingVertical: 14, alignItems: 'center', borderWidth: 1.5, marginBottom: 12 },
  cancelBtnText: { fontWeight: '700' },
  supportLink: { alignItems: 'center', paddingVertical: 16 },
  supportText: {},
});

export default OrderDetailScreen;
