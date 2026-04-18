import React, { useState, useMemo } from 'react';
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
import { validatePassword } from '../../utils/validators';
import { AppTheme } from '../../theme/lightTheme';

type Props = NativeStackScreenProps<AuthStackParamList, 'ResetPassword'>;

const getPasswordStrength = (password: string): { level: number; label: string; color: string } => {
  if (!password) return { level: 0, label: '', color: 'transparent' };
  let score = 0;
  if (password.length >= 8) score++;
  if (/[A-Z]/.test(password)) score++;
  if (/[a-z]/.test(password)) score++;
  if (/[0-9]/.test(password)) score++;
  if (/[^A-Za-z0-9]/.test(password)) score++;

  if (score <= 2) return { level: 1, label: 'Weak', color: '#DC3545' };
  if (score === 3) return { level: 2, label: 'Fair', color: '#FFC107' };
  if (score === 4) return { level: 3, label: 'Good', color: '#17A2B8' };
  return { level: 4, label: 'Strong', color: '#28A745' };
};

const ResetPasswordScreen: React.FC<Props> = ({ route, navigation }) => {
  const { email, otp } = route.params;
  const { t } = useTranslation();
  const theme = useTheme() as { theme: AppTheme };
  const { colors, typography, spacing, borderRadius } = theme.theme;

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<{ password?: string; confirmPassword?: string }>({});

  const strength = useMemo(() => getPasswordStrength(password), [password]);

  const validate = (): boolean => {
    const newErrors: { password?: string; confirmPassword?: string } = {};
    const passwordCheck = validatePassword(password);
    if (!passwordCheck.valid) {
      newErrors.password = passwordCheck.message;
    }
    if (password !== confirmPassword) {
      newErrors.confirmPassword = t('validation.passwordMismatch', { defaultValue: 'Passwords do not match' });
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleReset = async () => {
    if (!validate() || isLoading) return;

    setIsLoading(true);
    try {
      await authService.resetPassword({
        email,
        otp,
        password,
        password_confirmation: confirmPassword,
      });
      Alert.alert(
        t('auth.passwordReset', { defaultValue: 'Password Reset' }),
        t('auth.passwordResetSuccess', { defaultValue: 'Your password has been reset successfully. Please login.' }),
        [{ text: 'OK', onPress: () => navigation.navigate('Login') }],
      );
    } catch (err: any) {
      Alert.alert(
        t('common.error', { defaultValue: 'Error' }),
        err?.response?.data?.message || t('auth.resetFailed', { defaultValue: 'Failed to reset password.' }),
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
          {t('auth.resetPasswordTitle', { defaultValue: 'Reset Password' })}
        </Text>
        <Text style={styles.description}>
          {t('auth.resetPasswordDescription', { defaultValue: 'Create a new strong password for your account.' })}
        </Text>

        {/* New Password */}
        <View style={styles.inputGroup}>
          <Text style={styles.label}>{t('auth.newPassword', { defaultValue: 'New Password' })}</Text>
          <View style={[styles.inputContainer, errors.password ? styles.inputError : null]}>
            <Text style={styles.inputIcon}>🔒</Text>
            <TextInput
              style={styles.input}
              placeholder={t('auth.newPasswordPlaceholder', { defaultValue: 'Enter new password' })}
              placeholderTextColor={colors.textMuted}
              value={password}
              onChangeText={(text) => {
                setPassword(text);
                if (errors.password) setErrors((prev) => ({ ...prev, password: undefined }));
              }}
              secureTextEntry={!showPassword}
            />
            <TouchableOpacity onPress={() => setShowPassword(!showPassword)} style={styles.eyeButton}>
              <Text style={styles.eyeIcon}>{showPassword ? '👁️' : '🙈'}</Text>
            </TouchableOpacity>
          </View>
          {errors.password && <Text style={styles.errorText}>{errors.password}</Text>}

          {/* Strength Indicator */}
          {password.length > 0 && (
            <View style={styles.strengthContainer}>
              <View style={styles.strengthBars}>
                {[1, 2, 3, 4].map((level) => (
                  <View
                    key={level}
                    style={[
                      styles.strengthBar,
                      { backgroundColor: level <= strength.level ? strength.color : colors.border },
                    ]}
                  />
                ))}
              </View>
              <Text style={[styles.strengthText, { color: strength.color }]}>
                {strength.label}
              </Text>
            </View>
          )}
        </View>

        {/* Confirm Password */}
        <View style={styles.inputGroup}>
          <Text style={styles.label}>{t('auth.confirmPassword', { defaultValue: 'Confirm Password' })}</Text>
          <View style={[styles.inputContainer, errors.confirmPassword ? styles.inputError : null]}>
            <Text style={styles.inputIcon}>🔒</Text>
            <TextInput
              style={styles.input}
              placeholder={t('auth.confirmPasswordPlaceholder', { defaultValue: 'Re-enter new password' })}
              placeholderTextColor={colors.textMuted}
              value={confirmPassword}
              onChangeText={(text) => {
                setConfirmPassword(text);
                if (errors.confirmPassword) setErrors((prev) => ({ ...prev, confirmPassword: undefined }));
              }}
              secureTextEntry={!showConfirmPassword}
            />
            <TouchableOpacity onPress={() => setShowConfirmPassword(!showConfirmPassword)} style={styles.eyeButton}>
              <Text style={styles.eyeIcon}>{showConfirmPassword ? '👁️' : '🙈'}</Text>
            </TouchableOpacity>
          </View>
          {errors.confirmPassword && <Text style={styles.errorText}>{errors.confirmPassword}</Text>}
        </View>

        {/* Reset Button */}
        <TouchableOpacity
          style={[styles.resetButton, isLoading && styles.resetButtonDisabled]}
          onPress={handleReset}
          disabled={isLoading}
          activeOpacity={0.8}
        >
          {isLoading ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text style={styles.resetButtonText}>
              {t('auth.resetPassword', { defaultValue: 'Reset Password' })}
            </Text>
          )}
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
    eyeButton: {
      padding: spacing.xs,
    },
    eyeIcon: {
      fontSize: 16,
    },
    errorText: {
      fontFamily: typography.fontFamily.regular,
      fontSize: typography.fontSize.xs,
      color: colors.error,
      marginTop: spacing.xs,
    },
    strengthContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      marginTop: spacing.sm,
    },
    strengthBars: {
      flexDirection: 'row',
      flex: 1,
      gap: 4,
    },
    strengthBar: {
      flex: 1,
      height: 4,
      borderRadius: 2,
    },
    strengthText: {
      fontFamily: typography.fontFamily.medium,
      fontSize: typography.fontSize.xs,
      marginLeft: spacing.sm,
    },
    resetButton: {
      backgroundColor: colors.primary,
      borderRadius: borderRadius.lg,
      height: 52,
      justifyContent: 'center',
      alignItems: 'center',
    },
    resetButtonDisabled: {
      opacity: 0.7,
    },
    resetButtonText: {
      fontFamily: typography.fontFamily.semiBold,
      fontSize: typography.fontSize.md,
      color: '#FFFFFF',
    },
  });

export default ResetPasswordScreen;
