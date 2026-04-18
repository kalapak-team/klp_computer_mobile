import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  Alert,
  StatusBar,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useTranslation } from 'react-i18next';
import { AuthStackParamList } from '../../navigation/types';
import { useTheme } from '../../hooks/useTheme';
import { authService } from '../../api/services/authService';
import { validateEmail } from '../../utils/validators';
import { AppTheme } from '../../theme/lightTheme';

type Props = NativeStackScreenProps<AuthStackParamList, 'ForgotPassword'>;

const ForgotPasswordScreen: React.FC<Props> = ({ navigation }) => {
  const { t } = useTranslation();
  const theme = useTheme() as { theme: AppTheme };
  const { colors, typography, spacing, borderRadius } = theme.theme;

  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSendOtp = async () => {
    setError('');
    if (!email.trim()) {
      setError(t('validation.emailRequired', { defaultValue: 'Email is required' }));
      return;
    }
    if (!validateEmail(email)) {
      setError(t('validation.emailInvalid', { defaultValue: 'Invalid email address' }));
      return;
    }

    setIsLoading(true);
    try {
      await authService.forgotPassword(email.trim());
      Alert.alert(
        t('auth.otpSent', { defaultValue: 'OTP Sent' }),
        t('auth.otpSentMessage', { defaultValue: 'A verification code has been sent to your email.' }),
        [{ text: 'OK', onPress: () => navigation.navigate('OtpVerify', { email: email.trim() }) }],
      );
    } catch (err: any) {
      Alert.alert(
        t('common.error', { defaultValue: 'Error' }),
        err?.response?.data?.message || t('auth.otpSendFailed', { defaultValue: 'Failed to send OTP. Please try again.' }),
      );
    } finally {
      setIsLoading(false);
    }
  };

  const styles = makeStyles(colors, typography, spacing, borderRadius);

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <StatusBar barStyle="dark-content" backgroundColor={colors.background} />
      <View style={styles.content}>
        <Text style={styles.title}>
          {t('auth.forgotPasswordTitle', { defaultValue: 'Forgot Password' })}
        </Text>
        <Text style={styles.description}>
          {t('auth.forgotPasswordDescription', {
            defaultValue: 'Enter your registered email address and we will send you a verification code to reset your password.',
          })}
        </Text>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>{t('auth.email', { defaultValue: 'Email' })}</Text>
          <View style={[styles.inputContainer, error ? styles.inputError : null]}>
            <Text style={styles.inputIcon}>📧</Text>
            <TextInput
              style={styles.input}
              placeholder={t('auth.emailPlaceholder', { defaultValue: 'Enter your email' })}
              placeholderTextColor={colors.textMuted}
              value={email}
              onChangeText={(text) => {
                setEmail(text);
                if (error) setError('');
              }}
              keyboardType="email-address"
              autoCapitalize="none"
              autoFocus
            />
          </View>
          {error ? <Text style={styles.errorText}>{error}</Text> : null}
        </View>

        <TouchableOpacity
          style={[styles.sendButton, isLoading && styles.sendButtonDisabled]}
          onPress={handleSendOtp}
          disabled={isLoading}
          activeOpacity={0.8}
        >
          {isLoading ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text style={styles.sendButtonText}>
              {t('auth.sendOtp', { defaultValue: 'Send OTP' })}
            </Text>
          )}
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.navigate('Login')}
        >
          <Text style={styles.backButtonText}>
            {t('auth.backToLogin', { defaultValue: '← Back to Login' })}
          </Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
};

const makeStyles = (
  colors: AppTheme['colors'],
  typography: AppTheme['typography'],
  spacing: AppTheme['spacing'],
  borderRadius: AppTheme['borderRadius'],
) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background,
    },
    content: {
      flex: 1,
      paddingHorizontal: spacing.screenPadding,
      paddingTop: spacing['4xl'],
    },
    title: {
      fontFamily: typography.fontFamily.bold,
      fontSize: typography.fontSize['2xl'],
      color: colors.text,
      marginBottom: spacing.md,
    },
    description: {
      fontFamily: typography.fontFamily.regular,
      fontSize: typography.fontSize.base,
      color: colors.textSecondary,
      lineHeight: typography.lineHeight.base,
      marginBottom: spacing['2xl'],
    },
    inputGroup: {
      marginBottom: spacing.xl,
    },
    label: {
      fontFamily: typography.fontFamily.medium,
      fontSize: typography.fontSize.sm,
      color: colors.text,
      marginBottom: spacing.sm,
    },
    inputContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: colors.surface,
      borderRadius: borderRadius.lg,
      borderWidth: 1,
      borderColor: colors.border,
      paddingHorizontal: spacing.md,
      height: 52,
    },
    inputError: {
      borderColor: colors.error,
    },
    inputIcon: {
      fontSize: 16,
      marginRight: spacing.sm,
    },
    input: {
      flex: 1,
      fontFamily: typography.fontFamily.regular,
      fontSize: typography.fontSize.base,
      color: colors.text,
      paddingVertical: 0,
    },
    errorText: {
      fontFamily: typography.fontFamily.regular,
      fontSize: typography.fontSize.xs,
      color: colors.error,
      marginTop: spacing.xs,
    },
    sendButton: {
      backgroundColor: colors.primary,
      borderRadius: borderRadius.lg,
      height: 52,
      justifyContent: 'center',
      alignItems: 'center',
    },
    sendButtonDisabled: {
      opacity: 0.7,
    },
    sendButtonText: {
      fontFamily: typography.fontFamily.semiBold,
      fontSize: typography.fontSize.md,
      color: '#FFFFFF',
    },
    backButton: {
      alignItems: 'center',
      marginTop: spacing.xl,
    },
    backButtonText: {
      fontFamily: typography.fontFamily.medium,
      fontSize: typography.fontSize.base,
      color: colors.primary,
    },
  });

export default ForgotPasswordScreen;
