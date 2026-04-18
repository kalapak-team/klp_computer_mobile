import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useTranslation } from 'react-i18next';
import { OrdersStackParamList } from '../../navigation/types';
import { useTheme } from '../../hooks/useTheme';
import { OrderTracking } from '../../types/order';
import { orderService } from '../../api/services/orderService';
import { AppTheme } from '../../theme/lightTheme';

type Props = NativeStackScreenProps<OrdersStackParamList, 'OrderTracking'>;

const STEP_ICONS: Record<string, string> = {
  pending: '🕐',
  confirmed: '✅',
  processing: '📦',
  shipped: '🚚',
  out_for_delivery: '🏍️',
  delivered: '🎉',
  cancelled: '❌',
};

const OrderTrackingScreen: React.FC<Props> = ({ route }) => {
  const { id } = route.params;
  const { t } = useTranslation();
  const theme = useTheme() as { theme: AppTheme };
  const { colors, typography, spacing, borderRadius } = theme.theme;

  const [tracking, setTracking] = useState<OrderTracking[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchTracking = async () => {
      try {
        const response = await orderService.getOrderTracking(id);
        setTracking(response.data.data ?? []);
      } catch {
        Alert.alert(t('common.error'), t('tracking.loadError', { defaultValue: 'Failed to load tracking info' }));
      } finally {
        setIsLoading(false);
      }
    };
    fetchTracking();
  }, [id, t]);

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
        {/* Map Placeholder */}
        <View style={[styles.mapPlaceholder, { backgroundColor: colors.surfaceVariant, borderRadius: borderRadius.lg }]}>
          <Text style={[styles.mapIcon]}>🗺️</Text>
          <Text style={[styles.mapText, { color: colors.textSecondary, ...typography.body }]}>
            {t('tracking.mapPlaceholder', { defaultValue: 'Shipping Location' })}
          </Text>
        </View>

        {/* Timeline */}
        <View style={[styles.timelineContainer, { backgroundColor: colors.surface, borderRadius: borderRadius.lg, borderColor: colors.border }]}>
          <Text style={[styles.sectionTitle, { color: colors.text, ...typography.subtitle }]}>
            {t('tracking.title', { defaultValue: 'Order Tracking' })}
          </Text>
          {tracking.length === 0 ? (
            <Text style={[styles.noTracking, { color: colors.textMuted, ...typography.body }]}>
              {t('tracking.noInfo', { defaultValue: 'No tracking information available yet' })}
            </Text>
          ) : (
            tracking.map((step, index) => {
              const isLast = index === 0; // latest step first
              const isFirst = index === tracking.length - 1;
              const icon = STEP_ICONS[step.status] || '📍';

              return (
                <View key={step.id} style={styles.timelineStep}>
                  {/* Line & Circle */}
                  <View style={styles.timelineLeft}>
                    {!isFirst && <View style={[styles.lineTop, { backgroundColor: colors.border }]} />}
                    <View style={[styles.circle, {
                      backgroundColor: isLast ? colors.primary : colors.surfaceVariant,
                      borderColor: isLast ? colors.primary : colors.border,
                    }]}>
                      <Text style={styles.circleIcon}>{isLast ? '●' : '✓'}</Text>
                    </View>
                    {!isLast && <View style={[styles.lineBottom, { backgroundColor: colors.border }]} />}
                  </View>

                  {/* Content */}
                  <View style={[styles.stepContent, { backgroundColor: isLast ? colors.primary + '08' : 'transparent', borderRadius: borderRadius.md }]}>
                    <View style={styles.stepHeader}>
                      <Text style={styles.stepIcon}>{icon}</Text>
                      <Text style={[styles.stepStatus, {
                        color: isLast ? colors.primary : colors.text,
                        ...typography.body,
                        fontWeight: isLast ? '700' : '500',
                      }]}>
                        {step.status.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())}
                      </Text>
                    </View>
                    {step.description && (
                      <Text style={[styles.stepDesc, { color: colors.textSecondary, ...typography.caption }]}>
                        {step.description}
                      </Text>
                    )}
                    <Text style={[styles.stepTime, { color: colors.textMuted, ...typography.caption }]}>
                      {new Date(step.created_at).toLocaleString()}
                    </Text>
                    {step.location && (
                      <Text style={[styles.stepLocation, { color: colors.textSecondary, ...typography.caption }]}>
                        📍 {step.location}
                      </Text>
                    )}
                  </View>
                </View>
              );
            })
          )}
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  scrollContent: { padding: 16 },
  mapPlaceholder: { height: 180, justifyContent: 'center', alignItems: 'center', marginBottom: 16 },
  mapIcon: { fontSize: 40, marginBottom: 8 },
  mapText: {},
  timelineContainer: { padding: 16, borderWidth: 1 },
  sectionTitle: { fontWeight: '700', marginBottom: 16 },
  noTracking: { textAlign: 'center', paddingVertical: 20 },
  timelineStep: { flexDirection: 'row', minHeight: 80 },
  timelineLeft: { width: 32, alignItems: 'center' },
  lineTop: { width: 2, flex: 1 },
  lineBottom: { width: 2, flex: 1 },
  circle: { width: 24, height: 24, borderRadius: 12, borderWidth: 2, justifyContent: 'center', alignItems: 'center', zIndex: 1 },
  circleIcon: { fontSize: 10, color: '#FFF' },
  stepContent: { flex: 1, marginLeft: 12, paddingVertical: 8, paddingHorizontal: 12, marginBottom: 4 },
  stepHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 4 },
  stepIcon: { marginRight: 6, fontSize: 14 },
  stepStatus: {},
  stepDesc: { marginBottom: 4, marginLeft: 20 },
  stepTime: { marginLeft: 20 },
  stepLocation: { marginTop: 2, marginLeft: 20 },
});

export default OrderTrackingScreen;
