import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
  Alert,
  Image,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useTranslation } from 'react-i18next';
import { CartStackParamList } from '../../navigation/types';
import { useTheme } from '../../hooks/useTheme';
import { orderService } from '../../api/services/orderService';
import { Order } from '../../types/order';
import { formatPrice } from '../../utils/formatPrice';
import { AppTheme } from '../../theme/lightTheme';

type Props = NativeStackScreenProps<CartStackParamList, 'Payment'>;

const PaymentScreen: React.FC<Props> = ({ route, navigation }) => {
  const { orderId } = route.params;
  const { t } = useTranslation();
  const theme = useTheme() as { theme: AppTheme };
  const { colors, typography, spacing, borderRadius } = theme.theme;

  const [order, setOrder] = useState<Order | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isPaying, setIsPaying] = useState(false);
  const [cardNumber, setCardNumber] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvv, setCvv] = useState('');

  useEffect(() => {
    const fetchOrder = async () => {
      try {
        const response = await orderService.getOrderById(orderId);
        setOrder(response.data.data);
      } catch {
        Alert.alert(t('common.error'), t('payment.loadError', { defaultValue: 'Failed to load order' }));
      } finally {
        setIsLoading(false);
      }
    };
    fetchOrder();
  }, [orderId, t]);

  const handlePay = async () => {
    if (order?.payment_method === 'card') {
      if (!cardNumber.trim() || !expiry.trim() || !cvv.trim()) {
        Alert.alert(t('common.error'), t('payment.fillCard', { defaultValue: 'Please fill in card details' }));
        return;
      }
    }
    setIsPaying(true);
    // Simulate payment processing
    setTimeout(() => {
      setIsPaying(false);
      navigation.replace('OrderConfirm', { orderId });
    }, 2000);
  };

  if (isLoading) {
    return (
      <View style={[styles.centered, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  const isCard = order?.payment_method === 'card';
  const isBank = order?.payment_method === 'aba' || order?.payment_method === 'wing';

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Order Summary */}
        <View style={[styles.section, { backgroundColor: colors.surface, borderRadius: borderRadius.lg, borderColor: colors.border }]}>
          <Text style={[styles.sectionTitle, { color: colors.text, ...typography.subtitle }]}>
            {t('payment.orderSummary', { defaultValue: 'Order Summary' })}
          </Text>
          <View style={styles.summaryRow}>
            <Text style={[styles.summaryLabel, { color: colors.textSecondary }]}>{t('order.orderNumber', { defaultValue: 'Order #' })}</Text>
            <Text style={[styles.summaryValue, { color: colors.text }]}>{order?.order_number}</Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={[styles.summaryLabel, { color: colors.textSecondary }]}>{t('cart.total', { defaultValue: 'Total' })}</Text>
            <Text style={[styles.summaryValue, { color: colors.primary, ...typography.subtitle }]}>{formatPrice(order?.total ?? 0)}</Text>
          </View>
        </View>

        {/* Bank Transfer / QR */}
        {isBank && (
          <View style={[styles.section, { backgroundColor: colors.surface, borderRadius: borderRadius.lg, borderColor: colors.border }]}>
            <Text style={[styles.sectionTitle, { color: colors.text, ...typography.subtitle }]}>
              {order?.payment_method === 'aba' ? 'ABA Bank Transfer' : 'Wing Transfer'}
            </Text>
            <View style={[styles.qrPlaceholder, { backgroundColor: colors.surfaceVariant, borderRadius: borderRadius.lg }]}>
              <Text style={[styles.qrText, { color: colors.textSecondary }]}>📱 QR Code</Text>
              <Text style={[styles.qrSubtext, { color: colors.textMuted, ...typography.caption }]}>
                {t('payment.scanQR', { defaultValue: 'Scan to pay' })}
              </Text>
            </View>
            <View style={[styles.bankInfo, { borderColor: colors.border, borderRadius: borderRadius.md }]}>
              <Text style={[styles.bankLabel, { color: colors.textSecondary, ...typography.caption }]}>
                {t('payment.accountName', { defaultValue: 'Account Name' })}
              </Text>
              <Text style={[styles.bankValue, { color: colors.text, ...typography.body }]}>KLP Computer</Text>
              <Text style={[styles.bankLabel, { color: colors.textSecondary, ...typography.caption }]}>
                {t('payment.accountNumber', { defaultValue: 'Account Number' })}
              </Text>
              <Text style={[styles.bankValue, { color: colors.text, ...typography.body }]}>001 234 567</Text>
            </View>
          </View>
        )}

        {/* Card Input */}
        {isCard && (
          <View style={[styles.section, { backgroundColor: colors.surface, borderRadius: borderRadius.lg, borderColor: colors.border }]}>
            <Text style={[styles.sectionTitle, { color: colors.text, ...typography.subtitle }]}>
              {t('payment.cardDetails', { defaultValue: 'Card Details' })}
            </Text>
            <View style={styles.inputGroup}>
              <Text style={[styles.inputLabel, { color: colors.text, ...typography.caption }]}>{t('payment.cardNumber', { defaultValue: 'Card Number' })}</Text>
              <TextInput
                style={[styles.input, { color: colors.text, borderColor: colors.border, borderRadius: borderRadius.md, backgroundColor: colors.surfaceVariant }]}
                value={cardNumber}
                onChangeText={setCardNumber}
                placeholder="1234 5678 9012 3456"
                placeholderTextColor={colors.textMuted}
                keyboardType="numeric"
                maxLength={19}
              />
            </View>
            <View style={styles.cardRow}>
              <View style={[styles.inputGroup, { flex: 1, marginRight: 12 }]}>
                <Text style={[styles.inputLabel, { color: colors.text, ...typography.caption }]}>{t('payment.expiry', { defaultValue: 'Expiry' })}</Text>
                <TextInput
                  style={[styles.input, { color: colors.text, borderColor: colors.border, borderRadius: borderRadius.md, backgroundColor: colors.surfaceVariant }]}
                  value={expiry}
                  onChangeText={setExpiry}
                  placeholder="MM/YY"
                  placeholderTextColor={colors.textMuted}
                  maxLength={5}
                />
              </View>
              <View style={[styles.inputGroup, { flex: 1 }]}>
                <Text style={[styles.inputLabel, { color: colors.text, ...typography.caption }]}>CVV</Text>
                <TextInput
                  style={[styles.input, { color: colors.text, borderColor: colors.border, borderRadius: borderRadius.md, backgroundColor: colors.surfaceVariant }]}
                  value={cvv}
                  onChangeText={setCvv}
                  placeholder="123"
                  placeholderTextColor={colors.textMuted}
                  keyboardType="numeric"
                  maxLength={4}
                  secureTextEntry
                />
              </View>
            </View>
          </View>
        )}
      </ScrollView>

      <View style={[styles.bottomBar, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <TouchableOpacity
          style={[styles.payBtn, { backgroundColor: colors.primary, borderRadius: borderRadius.lg }]}
          onPress={handlePay}
          disabled={isPaying}
        >
          {isPaying ? (
            <ActivityIndicator color="#FFF" />
          ) : (
            <Text style={[styles.payBtnText, { color: '#FFF', ...typography.button }]}>
              {t('payment.payNow', { defaultValue: 'Pay Now' })} - {formatPrice(order?.total ?? 0)}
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
  summaryRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  summaryLabel: {},
  summaryValue: { fontWeight: '600' },
  qrPlaceholder: { alignItems: 'center', justifyContent: 'center', height: 200, marginBottom: 16 },
  qrText: { fontSize: 48, marginBottom: 8 },
  qrSubtext: {},
  bankInfo: { padding: 12, borderWidth: 1 },
  bankLabel: { marginBottom: 2 },
  bankValue: { fontWeight: '600', marginBottom: 8 },
  inputGroup: { marginBottom: 12 },
  inputLabel: { marginBottom: 6, fontWeight: '600' },
  input: { borderWidth: 1, paddingHorizontal: 14, paddingVertical: 12 },
  cardRow: { flexDirection: 'row' },
  bottomBar: { position: 'absolute', bottom: 0, left: 0, right: 0, padding: 16, borderTopWidth: 1 },
  payBtn: { paddingVertical: 14, alignItems: 'center' },
  payBtnText: { fontWeight: '700' },
});

export default PaymentScreen;
