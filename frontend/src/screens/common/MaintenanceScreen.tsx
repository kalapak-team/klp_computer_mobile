import React from 'react';
import {
  View,
  Text,
  StyleSheet,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import { useTheme } from '../../hooks/useTheme';
import { AppTheme } from '../../theme/lightTheme';

interface Props {
  estimatedTime?: string;
}

const MaintenanceScreen: React.FC<Props> = ({ estimatedTime }) => {
  const { t } = useTranslation();
  const theme = useTheme() as { theme: AppTheme };
  const { colors, typography, spacing, borderRadius } = theme.theme;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.content}>
        {/* Maintenance Illustration */}
        <View style={[styles.illustrationContainer, { backgroundColor: colors.surfaceVariant, borderRadius: 60 }]}>
          <Text style={styles.illustration}>🔧</Text>
        </View>

        <Text style={[styles.title, { color: colors.text, ...typography.h2 }]}>
          {t('maintenance.title', { defaultValue: 'Under Maintenance' })}
        </Text>
        <Text style={[styles.description, { color: colors.textSecondary, ...typography.body }]}>
          {t('maintenance.description', {
            defaultValue: 'We are currently performing scheduled maintenance to improve your experience. Please check back soon.',
          })}
        </Text>

        {estimatedTime && (
          <View style={[styles.timeCard, { backgroundColor: colors.surfaceVariant, borderRadius: borderRadius.lg }]}>
            <Text style={[styles.timeLabel, { color: colors.textSecondary, ...typography.caption }]}>
              {t('maintenance.estimatedTime', { defaultValue: 'Estimated completion' })}
            </Text>
            <Text style={[styles.timeValue, { color: colors.primary, ...typography.h3 }]}>
              {estimatedTime}
            </Text>
          </View>
        )}

        <Text style={[styles.apology, { color: colors.textMuted, ...typography.caption }]}>
          {t('maintenance.apology', { defaultValue: 'We apologize for any inconvenience.' })}
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  content: { alignItems: 'center', paddingHorizontal: 32 },
  illustrationContainer: { width: 120, height: 120, justifyContent: 'center', alignItems: 'center', marginBottom: 24 },
  illustration: { fontSize: 56 },
  title: { fontWeight: '700', marginBottom: 12, textAlign: 'center' },
  description: { textAlign: 'center', lineHeight: 22, marginBottom: 24 },
  timeCard: { paddingVertical: 16, paddingHorizontal: 24, alignItems: 'center', marginBottom: 24 },
  timeLabel: { marginBottom: 4 },
  timeValue: { fontWeight: '700' },
  apology: { textAlign: 'center' },
});

export default MaintenanceScreen;
