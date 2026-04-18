import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useTranslation } from 'react-i18next';
import { CartStackParamList } from '../../navigation/types';
import { useTheme } from '../../hooks/useTheme';
import { AppTheme } from '../../theme/lightTheme';
import client from '../../api/client';

type Props = NativeStackScreenProps<CartStackParamList, 'Coupon'>;

interface Coupon {
  id: string;
  code: string;
  description?: string;
  discount_type: string;
  discount_value: number;
  expires_at?: string;
}

const CouponScreen: React.FC<Props> = ({ navigation }) => {
  const { t } = useTranslation();
  const theme = useTheme() as { theme: AppTheme };
  const { colors, typography, spacing, borderRadius } = theme.theme;

  const [code, setCode] = useState('');
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isApplying, setIsApplying] = useState(false);

  const fetchCoupons = useCallback(async () => {
    try {
      const response = await client.get('/coupons/available');
      setCoupons(response.data.data ?? []);
    } catch { /* no available coupons endpoint */ } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCoupons();
  }, [fetchCoupons]);

  const handleApply = async (couponCode: string) => {
    if (!couponCode.trim()) return;
    setIsApplying(true);
    try {
      await client.post('/cart/coupon', { code: couponCode.trim() });
      Alert.alert(t('common.success', { defaultValue: 'Success' }), t('coupon.applied', { defaultValue: 'Coupon applied!' }));
      navigation.goBack();
    } catch (err: any) {
      Alert.alert(t('common.error'), err?.response?.data?.message || t('coupon.invalidCode', { defaultValue: 'Invalid coupon code' }));
    } finally {
      setIsApplying(false);
    }
  };

  const formatDiscount = (coupon: Coupon) => {
    if (coupon.discount_type === 'percentage') return `${coupon.discount_value}%`;
    return `$${coupon.discount_value}`;
  };

  const renderCoupon = ({ item }: { item: Coupon }) => (
    <View style={[styles.couponCard, { backgroundColor: colors.surface, borderRadius: borderRadius.lg, borderColor: colors.border }]}>
      <View style={styles.couponLeft}>
        <View style={[styles.codeBadge, { backgroundColor: colors.primary + '15', borderRadius: borderRadius.sm }]}>
          <Text style={[styles.codeText, { color: colors.primary, ...typography.subtitle }]}>{item.code}</Text>
        </View>
        {item.description && (
          <Text style={[styles.couponDesc, { color: colors.textSecondary, ...typography.caption }]}>{item.description}</Text>
        )}
        <Text style={[styles.discountText, { color: colors.success, ...typography.body }]}>
          {t('coupon.save', { defaultValue: 'Save' })} {formatDiscount(item)}
        </Text>
        {item.expires_at && (
          <Text style={[styles.expiryText, { color: colors.textMuted, ...typography.caption }]}>
            {t('coupon.expires', { defaultValue: 'Expires' })}: {new Date(item.expires_at).toLocaleDateString()}
          </Text>
        )}
      </View>
      <TouchableOpacity
        style={[styles.useBtn, { backgroundColor: colors.primary, borderRadius: borderRadius.md }]}
        onPress={() => handleApply(item.code)}
        disabled={isApplying}
      >
        <Text style={[styles.useBtnText, { color: '#FFF', ...typography.button }]}>{t('coupon.use', { defaultValue: 'Use' })}</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Input */}
      <View style={[styles.inputContainer, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <TextInput
          style={[styles.input, { color: colors.text, borderColor: colors.border, borderRadius: borderRadius.md, ...typography.body }]}
          placeholder={t('coupon.enterCode', { defaultValue: 'Enter coupon code' })}
          placeholderTextColor={colors.textMuted}
          value={code}
          onChangeText={setCode}
          autoCapitalize="characters"
        />
        <TouchableOpacity
          style={[styles.applyBtn, { backgroundColor: colors.primary, borderRadius: borderRadius.md }]}
          onPress={() => handleApply(code)}
          disabled={isApplying || !code.trim()}
        >
          {isApplying ? (
            <ActivityIndicator color="#FFF" size="small" />
          ) : (
            <Text style={[styles.applyBtnText, { color: '#FFF', ...typography.button }]}>{t('cart.apply', { defaultValue: 'Apply' })}</Text>
          )}
        </TouchableOpacity>
      </View>

      {/* Available Coupons */}
      {isLoading ? (
        <View style={styles.centered}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      ) : (
        <FlatList
          data={coupons}
          keyExtractor={(item) => item.id}
          renderItem={renderCoupon}
          contentContainerStyle={styles.listContent}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Text style={[styles.emptyText, { color: colors.textMuted, ...typography.body }]}>
                {t('coupon.noCoupons', { defaultValue: 'No coupons available' })}
              </Text>
            </View>
          }
          ListHeaderComponent={
            coupons.length > 0 ? (
              <Text style={[styles.listTitle, { color: colors.text, ...typography.subtitle }]}>
                {t('coupon.available', { defaultValue: 'Available Coupons' })}
              </Text>
            ) : null
          }
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  inputContainer: { flexDirection: 'row', padding: 16, borderBottomWidth: 1, alignItems: 'center' },
  input: { flex: 1, borderWidth: 1, paddingHorizontal: 14, paddingVertical: 10, marginRight: 8 },
  applyBtn: { paddingHorizontal: 20, paddingVertical: 12 },
  applyBtnText: { fontWeight: '700' },
  listContent: { padding: 16 },
  listTitle: { fontWeight: '700', marginBottom: 12 },
  couponCard: { flexDirection: 'row', padding: 16, borderWidth: 1, marginBottom: 12, alignItems: 'center' },
  couponLeft: { flex: 1 },
  codeBadge: { alignSelf: 'flex-start', paddingHorizontal: 8, paddingVertical: 4, marginBottom: 6 },
  codeText: { fontWeight: '700' },
  couponDesc: { marginBottom: 4 },
  discountText: { fontWeight: '600', marginBottom: 4 },
  expiryText: {},
  useBtn: { paddingHorizontal: 16, paddingVertical: 10, marginLeft: 12 },
  useBtnText: { fontWeight: '700' },
  emptyContainer: { alignItems: 'center', paddingVertical: 40 },
  emptyText: {},
});

export default CouponScreen;
