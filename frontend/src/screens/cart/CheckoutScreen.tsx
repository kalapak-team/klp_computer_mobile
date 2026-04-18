import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useTranslation } from 'react-i18next';
import { CartStackParamList } from '../../navigation/types';
import { useTheme } from '../../hooks/useTheme';
import { useAuth } from '../../hooks/useAuth';
import { useCart } from '../../hooks/useCart';
import { Address } from '../../types/user';
import { userService } from '../../api/services/userService';
import { orderService } from '../../api/services/orderService';
import { formatPrice } from '../../utils/formatPrice';
import { AppTheme } from '../../theme/lightTheme';

type Props = NativeStackScreenProps<CartStackParamList, 'Checkout'>;

type PaymentMethodKey = 'cash' | 'aba' | 'wing' | 'card';

const PAYMENT_METHODS: { key: PaymentMethodKey; label: string; icon: string }[] = [
  { key: 'cash', label: 'Cash on Delivery', icon: '💵' },
  { key: 'aba', label: 'ABA Bank', icon: '🏦' },
  { key: 'wing', label: 'Wing', icon: '📱' },
  { key: 'card', label: 'Credit/Debit Card', icon: '💳' },
];

const CheckoutScreen: React.FC<Props> = ({ navigation }) => {
  const { t } = useTranslation();
  const theme = useTheme() as { theme: AppTheme };
  const { colors, typography, spacing, borderRadius } = theme.theme;
  const { user } = useAuth();
  const { items, cart, refreshCart } = useCart();

  const [addresses, setAddresses] = useState<Address[]>([]);
  const [selectedAddress, setSelectedAddress] = useState<Address | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethodKey>('cash');
  const [isPlacingOrder, setIsPlacingOrder] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [showItems, setShowItems] = useState(false);

  const fetchAddresses = useCallback(async () => {
    try {
      const response = await userService.getAddresses();
      const addrs: Address[] = response.data.data;
      setAddresses(addrs);
      const defaultAddr = addrs.find((a) => a.is_default) || addrs[0];
      if (defaultAddr) setSelectedAddress(defaultAddr);
    } catch { /* ignore */ } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAddresses();
  }, [fetchAddresses]);

  const handlePlaceOrder = async () => {
    if (!selectedAddress) {
      Alert.alert(t('common.error'), t('checkout.selectAddress', { defaultValue: 'Please select a delivery address' }));
      return;
    }
    setIsPlacingOrder(true);
    try {
      const response = await orderService.placeOrder({
        address_id: selectedAddress.id,
        payment_method: paymentMethod,
        coupon_code: cart?.coupon_code,
      });
      const orderId = response.data.data.id;
      if (paymentMethod !== 'cash') {
        navigation.replace('Payment', { orderId });
      } else {
        navigation.replace('OrderConfirm', { orderId });
      }
    } catch (err: any) {
      Alert.alert(
        t('common.error'),
        err?.response?.data?.message || t('checkout.orderError', { defaultValue: 'Failed to place order' }),
      );
    } finally {
      setIsPlacingOrder(false);
    }
  };

  if (isLoading) {
    return (
      <View style={[styles.centered, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Delivery Address */}
        <View style={[styles.section, { backgroundColor: colors.surface, borderRadius: borderRadius.lg, borderColor: colors.border }]}>
          <Text style={[styles.sectionTitle, { color: colors.text, ...typography.subtitle }]}>
            {t('checkout.deliveryAddress', { defaultValue: 'Delivery Address' })}
          </Text>
          {selectedAddress ? (
            <View style={styles.addressCard}>
              <View style={[styles.labelBadge, { backgroundColor: colors.primary + '15', borderRadius: borderRadius.sm }]}>
                <Text style={[styles.labelText, { color: colors.primary, ...typography.caption }]}>
                  {selectedAddress.label || 'Home'}
                </Text>
              </View>
              <Text style={[styles.addressName, { color: colors.text, ...typography.body }]}>{selectedAddress.name}</Text>
              <Text style={[styles.addressPhone, { color: colors.textSecondary, ...typography.caption }]}>{selectedAddress.phone}</Text>
              <Text style={[styles.addressLine, { color: colors.textSecondary, ...typography.caption }]}>
                {selectedAddress.address_line}, {selectedAddress.city}
                {selectedAddress.state ? `, ${selectedAddress.state}` : ''}
              </Text>
            </View>
          ) : (
            <Text style={[styles.noAddress, { color: colors.textMuted, ...typography.body }]}>
              {t('checkout.noAddress', { defaultValue: 'No address selected' })}
            </Text>
          )}
          <View style={styles.addressActions}>
            <TouchableOpacity
              style={[styles.changeBtn, { borderColor: colors.primary, borderRadius: borderRadius.md }]}
              onPress={() => navigation.navigate('AddressSelect')}
            >
              <Text style={[styles.changeBtnText, { color: colors.primary, ...typography.button }]}>
                {t('checkout.changeAddress', { defaultValue: 'Change' })}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.addNewBtn, { backgroundColor: colors.primary, borderRadius: borderRadius.md }]}
              onPress={() => navigation.navigate('AddAddress')}
            >
              <Text style={[styles.addNewBtnText, { color: '#FFF', ...typography.button }]}>
                {t('checkout.addNew', { defaultValue: 'Add New' })}
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Order Items */}
        <View style={[styles.section, { backgroundColor: colors.surface, borderRadius: borderRadius.lg, borderColor: colors.border }]}>
          <TouchableOpacity style={styles.sectionHeader} onPress={() => setShowItems(!showItems)}>
            <Text style={[styles.sectionTitle, { color: colors.text, ...typography.subtitle }]}>
              {t('checkout.orderItems', { defaultValue: 'Order Items' })} ({items.length})
            </Text>
            <Text style={[styles.expandIcon, { color: colors.textSecondary }]}>{showItems ? '▲' : '▼'}</Text>
          </TouchableOpacity>
          {showItems && items.map((item) => (
            <View key={item.id} style={[styles.orderItem, { borderColor: colors.border }]}>
              <Image
                source={{ uri: item.product?.images?.[0]?.image_url }}
                style={[styles.orderItemImage, { borderRadius: borderRadius.sm }]}
              />
              <View style={styles.orderItemInfo}>
                <Text style={[styles.orderItemName, { color: colors.text, ...typography.body }]} numberOfLines={1}>
                  {item.product?.name}
                </Text>
                <Text style={[styles.orderItemQty, { color: colors.textSecondary, ...typography.caption }]}>
                  x{item.quantity}
                </Text>
              </View>
              <Text style={[styles.orderItemPrice, { color: colors.text, ...typography.body }]}>
                {formatPrice(item.price * item.quantity)}
              </Text>
            </View>
          ))}
        </View>

        {/* Coupon */}
        <View style={[styles.section, { backgroundColor: colors.surface, borderRadius: borderRadius.lg, borderColor: colors.border }]}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: colors.text, ...typography.subtitle }]}>
              {t('checkout.coupon', { defaultValue: 'Coupon' })}
            </Text>
            {cart?.coupon_code ? (
              <View style={[styles.couponBadge, { backgroundColor: colors.success + '15', borderRadius: borderRadius.sm }]}>
                <Text style={[styles.couponCodeText, { color: colors.success, ...typography.caption }]}>
                  {cart.coupon_code}
                </Text>
              </View>
            ) : (
              <TouchableOpacity onPress={() => navigation.navigate('Coupon')}>
                <Text style={[styles.addCouponText, { color: colors.primary, ...typography.body }]}>
                  {t('checkout.addCoupon', { defaultValue: 'Add Coupon' })}
                </Text>
              </TouchableOpacity>
            )}
          </View>
        </View>

        {/* Payment Method */}
        <View style={[styles.section, { backgroundColor: colors.surface, borderRadius: borderRadius.lg, borderColor: colors.border }]}>
          <Text style={[styles.sectionTitle, { color: colors.text, ...typography.subtitle }]}>
            {t('checkout.paymentMethod', { defaultValue: 'Payment Method' })}
          </Text>
          {PAYMENT_METHODS.map((method) => (
            <TouchableOpacity
              key={method.key}
              style={[styles.paymentOption, { borderColor: paymentMethod === method.key ? colors.primary : colors.border, borderRadius: borderRadius.md }]}
              onPress={() => setPaymentMethod(method.key)}
            >
              <View style={[styles.radio, { borderColor: paymentMethod === method.key ? colors.primary : colors.textMuted }]}>
                {paymentMethod === method.key && <View style={[styles.radioInner, { backgroundColor: colors.primary }]} />}
              </View>
              <Text style={styles.paymentIcon}>{method.icon}</Text>
              <Text style={[styles.paymentLabel, { color: colors.text, ...typography.body }]}>{method.label}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Order Summary */}
        <View style={[styles.section, { backgroundColor: colors.surface, borderRadius: borderRadius.lg, borderColor: colors.border }]}>
          <Text style={[styles.sectionTitle, { color: colors.text, ...typography.subtitle }]}>
            {t('checkout.orderSummary', { defaultValue: 'Order Summary' })}
          </Text>
          <View style={styles.summaryRow}>
            <Text style={[styles.summaryLabel, { color: colors.textSecondary }]}>{t('cart.subtotal', { defaultValue: 'Subtotal' })}</Text>
            <Text style={[styles.summaryValue, { color: colors.text }]}>{formatPrice(cart?.subtotal ?? 0)}</Text>
          </View>
          {(cart?.discount ?? 0) > 0 && (
            <View style={styles.summaryRow}>
              <Text style={[styles.summaryLabel, { color: colors.success }]}>{t('cart.discount', { defaultValue: 'Discount' })}</Text>
              <Text style={[styles.summaryValue, { color: colors.success }]}>-{formatPrice(cart?.discount ?? 0)}</Text>
            </View>
          )}
          <View style={styles.summaryRow}>
            <Text style={[styles.summaryLabel, { color: colors.textSecondary }]}>{t('cart.shipping', { defaultValue: 'Shipping' })}</Text>
            <Text style={[styles.summaryValue, { color: colors.text }]}>{t('cart.free', { defaultValue: 'Free' })}</Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={[styles.summaryLabel, { color: colors.textSecondary }]}>{t('checkout.tax', { defaultValue: 'Tax' })}</Text>
            <Text style={[styles.summaryValue, { color: colors.text }]}>{formatPrice(0)}</Text>
          </View>
          <View style={[styles.divider, { backgroundColor: colors.border }]} />
          <View style={styles.summaryRow}>
            <Text style={[styles.totalLabel, { color: colors.text, ...typography.subtitle }]}>{t('cart.total', { defaultValue: 'Total' })}</Text>
            <Text style={[styles.totalValue, { color: colors.primary, ...typography.h3 }]}>{formatPrice(cart?.total ?? 0)}</Text>
          </View>
        </View>
      </ScrollView>

      {/* Place Order Button */}
      <View style={[styles.bottomBar, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <View style={styles.bottomSummary}>
          <Text style={[styles.bottomTotal, { color: colors.textSecondary, ...typography.caption }]}>{t('cart.total', { defaultValue: 'Total' })}</Text>
          <Text style={[styles.bottomPrice, { color: colors.primary, ...typography.h3 }]}>{formatPrice(cart?.total ?? 0)}</Text>
        </View>
        <TouchableOpacity
          style={[styles.placeOrderBtn, { backgroundColor: colors.primary, borderRadius: borderRadius.lg }]}
          onPress={handlePlaceOrder}
          disabled={isPlacingOrder}
        >
          {isPlacingOrder ? (
            <ActivityIndicator color="#FFF" />
          ) : (
            <Text style={[styles.placeOrderText, { color: '#FFF', ...typography.button }]}>
              {t('checkout.placeOrder', { defaultValue: 'Place Order' })}
            </Text>
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  scrollContent: { padding: 16, paddingBottom: 100 },
  section: { padding: 16, marginBottom: 12, borderWidth: 1 },
  sectionTitle: { fontWeight: '700', marginBottom: 12 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  expandIcon: { fontSize: 12 },
  addressCard: { marginBottom: 12 },
  labelBadge: { alignSelf: 'flex-start', paddingHorizontal: 8, paddingVertical: 2, marginBottom: 6 },
  labelText: { fontWeight: '600' },
  addressName: { fontWeight: '600', marginBottom: 2 },
  addressPhone: { marginBottom: 2 },
  addressLine: {},
  noAddress: { marginBottom: 12 },
  addressActions: { flexDirection: 'row', gap: 8 },
  changeBtn: { flex: 1, paddingVertical: 10, alignItems: 'center', borderWidth: 1 },
  changeBtnText: { fontWeight: '600' },
  addNewBtn: { flex: 1, paddingVertical: 10, alignItems: 'center' },
  addNewBtnText: { fontWeight: '600' },
  orderItem: { flexDirection: 'row', alignItems: 'center', paddingVertical: 8, borderBottomWidth: 1 },
  orderItemImage: { width: 40, height: 40, resizeMode: 'cover' },
  orderItemInfo: { flex: 1, marginLeft: 8 },
  orderItemName: {},
  orderItemQty: {},
  orderItemPrice: { fontWeight: '600' },
  couponBadge: { paddingHorizontal: 8, paddingVertical: 2 },
  couponCodeText: { fontWeight: '600' },
  addCouponText: {},
  paymentOption: { flexDirection: 'row', alignItems: 'center', padding: 12, borderWidth: 1, marginBottom: 8 },
  radio: { width: 20, height: 20, borderRadius: 10, borderWidth: 2, justifyContent: 'center', alignItems: 'center', marginRight: 10 },
  radioInner: { width: 10, height: 10, borderRadius: 5 },
  paymentIcon: { fontSize: 20, marginRight: 8 },
  paymentLabel: {},
  summaryRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  summaryLabel: {},
  summaryValue: { fontWeight: '500' },
  totalLabel: { fontWeight: '700' },
  totalValue: { fontWeight: '700' },
  divider: { height: 1, marginVertical: 8 },
  bottomBar: { position: 'absolute', bottom: 0, left: 0, right: 0, flexDirection: 'row', padding: 16, borderTopWidth: 1, alignItems: 'center' },
  bottomSummary: { flex: 1 },
  bottomTotal: {},
  bottomPrice: { fontWeight: '700' },
  placeOrderBtn: { paddingHorizontal: 32, paddingVertical: 14, alignItems: 'center', justifyContent: 'center', minWidth: 160 },
  placeOrderText: { fontWeight: '700' },
});

export default CheckoutScreen;
