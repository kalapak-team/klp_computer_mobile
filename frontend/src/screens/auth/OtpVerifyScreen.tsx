import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  StatusBar,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useTranslation } from 'react-i18next';
import { AuthStackParamList } from '../../navigation/types';
import { useTheme } from '../../hooks/useTheme';
import { authService } from '../../api/services/authService';
import { AppTheme } from '../../theme/lightTheme';

type Props = NativeStackScreenProps<AuthStackParamList, 'OtpVerify'>;

const OTP_LENGTH = 6;
const RESEND_TIMER = 60;

const OtpVerifyScreen: React.FC<Props> = ({ route, navigation }) => {
  const { email } = route.params;
  const { t } = useTranslation();
  const theme = useTheme() as { theme: AppTheme };
  const { colors, typography, spacing, borderRadius } = theme.theme;

  const [otp, setOtp] = useState<string[]>(Array(OTP_LENGTH).fill(''));
  const [isLoading, setIsLoading] = useState(false);
  const [timer, setTimer] = useState(RESEND_TIMER);
  const [canResend, setCanResend] = useState(false);

  const inputRefs = useRef<(TextInput | null)[]>([]);

  useEffect(() => {
    if (timer > 0) {
      const interval = setInterval(() => {
        setTimer((prev) => prev - 1);
      }, 1000);
      return () => clearInterval(interval);
    } else {
      setCanResend(true);
    }
  }, [timer]);

  const handleChange = useCallback(
    (text: string, index: number) => {
      // Only accept digits
      const digit = text.replace(/[^0-9]/g, '').slice(-1);
      const newOtp = [...otp];
      newOtp[index] = digit;
      setOtp(newOtp);

      // Auto-focus next
      if (digit && index < OTP_LENGTH - 1) {
        inputRefs.current[index + 1]?.focus();
      }
    },
    [otp],
  );

  const handleKeyPress = useCallback(
    (key: string, index: number) => {
      if (key === 'Backspace' && !otp[index] && index > 0) {
        inputRefs.current[index - 1]?.focus();
        const newOtp = [...otp];
        newOtp[index - 1] = '';
        setOtp(newOtp);
      }
    },
    [otp],
  );

  const handleVerify = async () => {
    const otpString = otp.join('');
    if (otpString.length !== OTP_LENGTH) {
      Alert.alert(
        t('common.error', { defaultValue: 'Error' }),
        t('auth.otpIncomplete', { defaultValue: 'Please enter the complete 6-digit code' }),
      );
      return;
    }

    setIsLoading(true);
    try {
      await authService.verifyOtp({ email, otp: otpString });
      navigation.navigate('ResetPassword', { email, otp: otpString });
    } catch (err: any) {
      Alert.alert(
        t('common.error', { defaultValue: 'Error' }),
        err?.response?.data?.message || t('auth.otpInvalid', { defaultValue: 'Invalid OTP. Please try again.' }),
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleResend = async () => {
    if (!canResend) return;
    setCanResend(false);
    setTimer(RESEND_TIMER);
    try {
      await authService.forgotPassword(email);
      Alert.alert(
        t('auth.otpResent', { defaultValue: 'OTP Resent' }),
        t('auth.otpResentMessage', { defaultValue: 'A new code has been sent to your email.' }),
      );
    } catch {
      Alert.alert(
        t('common.error', { defaultValue: 'Error' }),
        t('auth.resendFailed', { defaultValue: 'Failed to resend OTP.' }),
      );
    }
  };

  const formatTimer = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const styles = makeStyles(colors, typography, spacing, borderRadius);

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={colors.background} />
      <View style={styles.content}>
        <Text style={styles.title}>
          {t('auth.verifyOtp', { defaultValue: 'Verify OTP' })}
        </Text>
        <Text style={styles.description}>
          {t('auth.otpSentTo', { defaultValue: `Enter the 6-digit code sent to` })}{'\n'}
          <Text style={styles.emailText}>{email}</Text>
        </Text>

        {/* OTP Input Boxes */}
        <View style={styles.otpContainer}>
          {otp.map((digit, index) => (
            <TextInput
              key={index}
              ref={(ref) => { inputRefs.current[index] = ref; }}
              style={[
                styles.otpInput,
                digit ? styles.otpInputFilled : null,
              ]}
              value={digit}
              onChangeText={(text) => handleChange(text, index)}
              onKeyPress={({ nativeEvent }) => handleKeyPress(nativeEvent.key, index)}
              keyboardType="number-pad"
              maxLength={1}
              autoFocus={index === 0}
              selectTextOnFocus
            />
          ))}
        </View>

        {/* Timer & Resend */}
        <View style={styles.timerContainer}>
          {canResend ? (
            <TouchableOpacity onPress={handleResend}>
              <Text style={styles.resendText}>
                {t('auth.resendOtp', { defaultValue: 'Resend OTP' })}
              </Text>
            </TouchableOpacity>
          ) : (
            <Text style={styles.timerText}>
              {t('auth.resendIn', { defaultValue: 'Resend code in' })} {formatTimer(timer)}
            </Text>
          )}
        </View>

        {/* Verify Button */}
        <TouchableOpacity
          style={[styles.verifyButton, isLoading && styles.verifyButtonDisabled]}
          onPress={handleVerify}
          disabled={isLoading}
          activeOpacity={0.8}
        >
          {isLoading ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text style={styles.verifyButtonText}>
              {t('auth.verify', { defaultValue: 'Verify' })}
            </Text>
          )}
        </TouchableOpacity>
      </View>
    </View>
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
      lineHeight: typography.lineHeight.md,
      marginBottom: spacing['2xl'],
    },
    emailText: {
      fontFamily: typography.fontFamily.semiBold,
      color: colors.text,
    },
    otpContainer: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      marginBottom: spacing.xl,
    },
    otpInput: {
      width: 48,
      height: 56,
      borderRadius: borderRadius.lg,
      borderWidth: 2,
      borderColor: colors.border,
      backgroundColor: colors.surface,
      textAlign: 'center',
      fontFamily: typography.fontFamily.bold,
      fontSize: typography.fontSize.xl,
      color: colors.text,
    },
    otpInputFilled: {
      borderColor: colors.primary,
    },
    timerContainer: {
      alignItems: 'center',
      marginBottom: spacing['2xl'],
    },
    timerText: {
      fontFamily: typography.fontFamily.regular,
      fontSize: typography.fontSize.base,
      color: colors.textSecondary,
    },
    resendText: {
      fontFamily: typography.fontFamily.semiBold,
      fontSize: typography.fontSize.base,
      color: colors.primary,
    },
    verifyButton: {
      backgroundColor: colors.primary,
      borderRadius: borderRadius.lg,
      height: 52,
      justifyContent: 'center',
      alignItems: 'center',
    },
    verifyButtonDisabled: {
      opacity: 0.7,
    },
    verifyButtonText: {
      fontFamily: typography.fontFamily.semiBold,
      fontSize: typography.fontSize.md,
      color: '#FFFFFF',
    },
  });

export default OtpVerifyScreen;
