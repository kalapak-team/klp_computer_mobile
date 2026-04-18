import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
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
import { useAuth } from '../../hooks/useAuth';
import { validateEmail } from '../../utils/validators';
import { AppTheme } from '../../theme/lightTheme';

type Props = NativeStackScreenProps<AuthStackParamList, 'Login'>;

const LoginScreen: React.FC<Props> = ({ navigation }) => {
  const { t } = useTranslation();
  const theme = useTheme() as { theme: AppTheme };
  const { colors, typography, spacing, borderRadius } = theme.theme;
  const { login, isLoading } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});

  const validate = (): boolean => {
    const newErrors: { email?: string; password?: string } = {};
    if (!email.trim()) {
      newErrors.email = t('validation.emailRequired', { defaultValue: 'Email is required' });
    } else if (!validateEmail(email)) {
      newErrors.email = t('validation.emailInvalid', { defaultValue: 'Invalid email address' });
    }
    if (!password) {
      newErrors.password = t('validation.passwordRequired', { defaultValue: 'Password is required' });
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleLogin = async () => {
    if (!validate() || isLoading) return;
    try {
      await login({ email: email.trim(), password });
    } catch (error: any) {
      Alert.alert(
        t('auth.loginFailed', { defaultValue: 'Login Failed' }),
        error?.message || t('auth.loginError', { defaultValue: 'Please check your credentials and try again.' }),
      );
    }
  };

  const handleGoogleLogin = () => {
    // TODO: Implement Google OAuth
    Alert.alert(t('common.comingSoon', { defaultValue: 'Coming Soon' }));
  };

  const styles = makeStyles(colors, typography, spacing, borderRadius);

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <StatusBar barStyle="dark-content" backgroundColor={colors.background} />
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Logo */}
        <View style={styles.logoContainer}>
          <View style={styles.logoBox}>
            <Text style={styles.logoText}>KLP</Text>
          </View>
          <Text style={styles.welcomeText}>
            {t('auth.welcomeBack', { defaultValue: 'Welcome Back!' })}
          </Text>
          <Text style={styles.subtitleText}>
            {t('auth.loginSubtitle', { defaultValue: 'Sign in to continue shopping' })}
          </Text>
        </View>

        {/* Email Input */}
        <View style={styles.inputGroup}>
          <Text style={styles.label}>{t('auth.email', { defaultValue: 'Email' })}</Text>
          <View style={[styles.inputContainer, errors.email ? styles.inputError : null]}>
            <Text style={styles.inputIcon}>📧</Text>
            <TextInput
              style={styles.input}
              placeholder={t('auth.emailPlaceholder', { defaultValue: 'Enter your email' })}
              placeholderTextColor={colors.textMuted}
              value={email}
              onChangeText={(text) => {
                setEmail(text);
                if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }));
              }}
              keyboardType="email-address"
              autoCapitalize="none"
              autoComplete="email"
            />
          </View>
          {errors.email && <Text style={styles.errorText}>{errors.email}</Text>}
        </View>

        {/* Password Input */}
        <View style={styles.inputGroup}>
          <Text style={styles.label}>{t('auth.password', { defaultValue: 'Password' })}</Text>
          <View style={[styles.inputContainer, errors.password ? styles.inputError : null]}>
            <Text style={styles.inputIcon}>🔒</Text>
            <TextInput
              style={styles.input}
              placeholder={t('auth.passwordPlaceholder', { defaultValue: 'Enter your password' })}
              placeholderTextColor={colors.textMuted}
              value={password}
              onChangeText={(text) => {
                setPassword(text);
                if (errors.password) setErrors((prev) => ({ ...prev, password: undefined }));
              }}
              secureTextEntry={!showPassword}
              autoComplete="password"
            />
            <TouchableOpacity onPress={() => setShowPassword(!showPassword)} style={styles.eyeButton}>
              <Text style={styles.eyeIcon}>{showPassword ? '👁️' : '🙈'}</Text>
            </TouchableOpacity>
          </View>
          {errors.password && <Text style={styles.errorText}>{errors.password}</Text>}
        </View>

        {/* Forgot Password */}
        <TouchableOpacity
          style={styles.forgotButton}
          onPress={() => navigation.navigate('ForgotPassword')}
        >
          <Text style={styles.forgotText}>
            {t('auth.forgotPassword', { defaultValue: 'Forgot Password?' })}
          </Text>
        </TouchableOpacity>

        {/* Login Button */}
        <TouchableOpacity
          style={[styles.loginButton, isLoading && styles.loginButtonDisabled]}
          onPress={handleLogin}
          disabled={isLoading}
          activeOpacity={0.8}
        >
          {isLoading ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text style={styles.loginButtonText}>
              {t('auth.login', { defaultValue: 'Login' })}
            </Text>
          )}
        </TouchableOpacity>

        {/* Divider */}
        <View style={styles.divider}>
          <View style={styles.dividerLine} />
          <Text style={styles.dividerText}>{t('auth.or', { defaultValue: 'OR' })}</Text>
          <View style={styles.dividerLine} />
        </View>

        {/* Google Login */}
        <TouchableOpacity style={styles.googleButton} onPress={handleGoogleLogin} activeOpacity={0.8}>
          <Text style={styles.googleIcon}>G</Text>
          <Text style={styles.googleButtonText}>
            {t('auth.loginWithGoogle', { defaultValue: 'Continue with Google' })}
          </Text>
        </TouchableOpacity>

        {/* Register Link */}
        <View style={styles.registerContainer}>
          <Text style={styles.registerText}>
            {t('auth.noAccount', { defaultValue: "Don't have an account? " })}
          </Text>
          <TouchableOpacity onPress={() => navigation.navigate('Register')}>
            <Text style={styles.registerLink}>
              {t('auth.register', { defaultValue: 'Register' })}
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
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
    scrollContent: {
      flexGrow: 1,
      paddingHorizontal: spacing.screenPadding,
      paddingBottom: spacing['3xl'],
    },
    logoContainer: {
      alignItems: 'center',
      marginTop: spacing['4xl'],
      marginBottom: spacing['2xl'],
    },
    logoBox: {
      width: 72,
      height: 72,
      borderRadius: borderRadius.xl,
      backgroundColor: colors.primary,
      justifyContent: 'center',
      alignItems: 'center',
      marginBottom: spacing.base,
    },
    logoText: {
      fontFamily: typography.fontFamily.bold,
      fontSize: typography.fontSize.xl,
      color: '#FFFFFF',
    },
    welcomeText: {
      fontFamily: typography.fontFamily.bold,
      fontSize: typography.fontSize['2xl'],
      color: colors.text,
      marginBottom: spacing.xs,
    },
    subtitleText: {
      fontFamily: typography.fontFamily.regular,
      fontSize: typography.fontSize.base,
      color: colors.textSecondary,
    },
    inputGroup: {
      marginBottom: spacing.base,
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
    forgotButton: {
      alignSelf: 'flex-end',
      marginBottom: spacing.xl,
    },
    forgotText: {
      fontFamily: typography.fontFamily.medium,
      fontSize: typography.fontSize.sm,
      color: colors.primary,
    },
    loginButton: {
      backgroundColor: colors.primary,
      borderRadius: borderRadius.lg,
      height: 52,
      justifyContent: 'center',
      alignItems: 'center',
    },
    loginButtonDisabled: {
      opacity: 0.7,
    },
    loginButtonText: {
      fontFamily: typography.fontFamily.semiBold,
      fontSize: typography.fontSize.md,
      color: '#FFFFFF',
    },
    divider: {
      flexDirection: 'row',
      alignItems: 'center',
      marginVertical: spacing.xl,
    },
    dividerLine: {
      flex: 1,
      height: 1,
      backgroundColor: colors.border,
    },
    dividerText: {
      fontFamily: typography.fontFamily.medium,
      fontSize: typography.fontSize.sm,
      color: colors.textMuted,
      marginHorizontal: spacing.base,
    },
    googleButton: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: colors.surface,
      borderRadius: borderRadius.lg,
      borderWidth: 1,
      borderColor: colors.border,
      height: 52,
    },
    googleIcon: {
      fontFamily: typography.fontFamily.bold,
      fontSize: typography.fontSize.lg,
      color: '#4285F4',
      marginRight: spacing.sm,
    },
    googleButtonText: {
      fontFamily: typography.fontFamily.medium,
      fontSize: typography.fontSize.base,
      color: colors.text,
    },
    registerContainer: {
      flexDirection: 'row',
      justifyContent: 'center',
      marginTop: spacing.xl,
    },
    registerText: {
      fontFamily: typography.fontFamily.regular,
      fontSize: typography.fontSize.base,
      color: colors.textSecondary,
    },
    registerLink: {
      fontFamily: typography.fontFamily.semiBold,
      fontSize: typography.fontSize.base,
      color: colors.primary,
    },
  });

export default LoginScreen;
