import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Animated,
  TouchableOpacity,
  Easing,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useTranslation } from 'react-i18next';
import { CartStackParamList } from '../../navigation/types';
import { useTheme } from '../../hooks/useTheme';
import { AppTheme } from '../../theme/lightTheme';

type Props = NativeStackScreenProps<CartStackParamList, 'OrderConfirm'>;

const OrderConfirmScreen: React.FC<Props> = ({ route, navigation }) => {
  const { orderId } = route.params;
  const { t } = useTranslation();
  const theme = useTheme() as { theme: AppTheme };
  const { colors, typography, spacing, borderRadius } = theme.theme;

  const scaleAnim = useRef(new Animated.Value(0)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const confettiAnims = useRef(
    Array.from({ length: 12 }, () => ({
      x: new Animated.Value(0),
      y: new Animated.Value(0),
      opacity: new Animated.Value(1),
    })),
  ).current;

  useEffect(() => {
    // Checkmark animation
    Animated.sequence([
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 4,
        tension: 40,
        useNativeDriver: true,
      }),
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 400,
        useNativeDriver: true,
      }),
    ]).start();

    // Confetti animation
    confettiAnims.forEach((anim, i) => {
      const angle = (i / confettiAnims.length) * 2 * Math.PI;
      const distance = 80 + Math.random() * 60;
      Animated.parallel([
        Animated.timing(anim.x, {
          toValue: Math.cos(angle) * distance,
          duration: 800,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
          delay: 200,
        }),
        Animated.timing(anim.y, {
          toValue: Math.sin(angle) * distance - 40,
          duration: 800,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
          delay: 200,
        }),
        Animated.timing(anim.opacity, {
          toValue: 0,
          duration: 800,
          delay: 600,
          useNativeDriver: true,
        }),
      ]).start();
    });
  }, [scaleAnim, fadeAnim, confettiAnims]);

  const confettiColors = ['#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7', '#DDA0DD', '#FF6B35', '#1A73E8', '#28A745', '#FFC107', '#DC3545', '#17A2B8'];

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.content}>
        {/* Confetti */}
        <View style={styles.confettiContainer}>
          {confettiAnims.map((anim, i) => (
            <Animated.View
              key={i}
              style={[
                styles.confetti,
                {
                  backgroundColor: confettiColors[i % confettiColors.length],
                  transform: [{ translateX: anim.x }, { translateY: anim.y }],
                  opacity: anim.opacity,
                },
              ]}
            />
          ))}
        </View>

        {/* Checkmark */}
        <Animated.View
          style={[
            styles.checkCircle,
            {
              backgroundColor: colors.success,
              transform: [{ scale: scaleAnim }],
            },
          ]}
        >
          <Text style={styles.checkIcon}>✓</Text>
        </Animated.View>

        <Animated.View style={{ opacity: fadeAnim }}>
          <Text style={[styles.title, { color: colors.text, ...typography.h2 }]}>
            {t('orderConfirm.title', { defaultValue: 'Order Placed Successfully!' })}
          </Text>
          <Text style={[styles.subtitle, { color: colors.textSecondary, ...typography.body }]}>
            {t('orderConfirm.subtitle', { defaultValue: 'Thank you for your purchase' })}
          </Text>
          <View style={[styles.orderIdCard, { backgroundColor: colors.surfaceVariant, borderRadius: borderRadius.lg }]}>
            <Text style={[styles.orderIdLabel, { color: colors.textSecondary, ...typography.caption }]}>
              {t('orderConfirm.orderNumber', { defaultValue: 'Order Number' })}
            </Text>
            <Text style={[styles.orderIdValue, { color: colors.primary, ...typography.h3 }]}>
              #{orderId}
            </Text>
          </View>

          <TouchableOpacity
            style={[styles.viewOrderBtn, { backgroundColor: colors.primary, borderRadius: borderRadius.lg }]}
            onPress={() => {
              navigation.getParent()?.navigate('OrdersTab', { screen: 'OrderDetail', params: { id: orderId } });
            }}
          >
            <Text style={[styles.viewOrderText, { color: '#FFF', ...typography.button }]}>
              {t('orderConfirm.viewOrder', { defaultValue: 'View Order' })}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.continueBtn, { borderColor: colors.primary, borderRadius: borderRadius.lg }]}
            onPress={() => {
              navigation.getParent()?.navigate('ShopTab');
            }}
          >
            <Text style={[styles.continueText, { color: colors.primary, ...typography.button }]}>
              {t('orderConfirm.continueShopping', { defaultValue: 'Continue Shopping' })}
            </Text>
          </TouchableOpacity>
        </Animated.View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 32 },
  confettiContainer: { position: 'absolute', top: '40%' },
  confetti: { position: 'absolute', width: 8, height: 8, borderRadius: 4 },
  checkCircle: { width: 80, height: 80, borderRadius: 40, justifyContent: 'center', alignItems: 'center', marginBottom: 24 },
  checkIcon: { fontSize: 40, color: '#FFF', fontWeight: '700' },
  title: { textAlign: 'center', marginBottom: 8 },
  subtitle: { textAlign: 'center', marginBottom: 24 },
  orderIdCard: { alignItems: 'center', padding: 16, marginBottom: 32, width: '100%' },
  orderIdLabel: { marginBottom: 4 },
  orderIdValue: { fontWeight: '700' },
  viewOrderBtn: { paddingVertical: 14, paddingHorizontal: 48, alignItems: 'center', marginBottom: 12, width: '100%' },
  viewOrderText: { fontWeight: '700' },
  continueBtn: { paddingVertical: 14, paddingHorizontal: 48, alignItems: 'center', borderWidth: 1.5, width: '100%' },
  continueText: { fontWeight: '700' },
});

export default OrderConfirmScreen;
