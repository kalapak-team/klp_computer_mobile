import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import { useTheme } from '../../hooks/useTheme';
import { AppTheme } from '../../theme/lightTheme';

interface Props {
  message?: string;
  onRetry?: () => void;
  onGoHome?: () => void;
}

const ErrorScreen: React.FC<Props> = ({ message, onRetry, onGoHome }) => {
  const { t } = useTranslation();
  const theme = useTheme() as { theme: AppTheme };
  const { colors, typography, spacing, borderRadius } = theme.theme;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.content}>
        {/* Error Illustration */}
        <View style={[styles.illustrationContainer, { backgroundColor: colors.surfaceVariant, borderRadius: 60 }]}>
          <Text style={styles.illustration}>⚠️</Text>
        </View>

        <Text style={[styles.title, { color: colors.text, ...typography.h2 }]}>
          {t('error.title', { defaultValue: 'Oops!' })}
        </Text>
        <Text style={[styles.message, { color: colors.textSecondary, ...typography.body }]}>
          {message || t('error.defaultMessage', { defaultValue: 'Something went wrong. Please try again later.' })}
        </Text>

        <View style={styles.actions}>
          {onRetry && (
            <TouchableOpacity
              style={[styles.retryBtn, { backgroundColor: colors.primary, borderRadius: borderRadius.lg }]}
              onPress={onRetry}
            >
              <Text style={[styles.retryBtnText, { color: '#FFF', ...typography.button }]}>
                {t('error.retry', { defaultValue: 'Retry' })}
              </Text>
            </TouchableOpacity>
          )}
          {onGoHome && (
            <TouchableOpacity
              style={[styles.homeBtn, { borderColor: colors.primary, borderRadius: borderRadius.lg }]}
              onPress={onGoHome}
            >
              <Text style={[styles.homeBtnText, { color: colors.primary, ...typography.button }]}>
                {t('error.goHome', { defaultValue: 'Go Home' })}
              </Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  content: { alignItems: 'center', paddingHorizontal: 32 },
  illustrationContainer: { width: 120, height: 120, justifyContent: 'center', alignItems: 'center', marginBottom: 24 },
  illustration: { fontSize: 56 },
  title: { fontWeight: '700', marginBottom: 8, textAlign: 'center' },
  message: { textAlign: 'center', lineHeight: 22, marginBottom: 32 },
  actions: { width: '100%', gap: 12 },
  retryBtn: { paddingVertical: 14, alignItems: 'center', width: '100%' },
  retryBtnText: { fontWeight: '700' },
  homeBtn: { paddingVertical: 14, alignItems: 'center', width: '100%', borderWidth: 1.5 },
  homeBtnText: { fontWeight: '700' },
});

export default ErrorScreen;
