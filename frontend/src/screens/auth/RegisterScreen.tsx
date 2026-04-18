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
import { validateEmail, validatePassword, validateName, validatePhone } from '../../utils/validators';
import { AppTheme } from '../../theme/lightTheme';

type Props = NativeStackScreenProps<AuthStackParamList, 'Register'>;

interface FormData {
  name: string;
  email: string;
  phone: string;
  password: string;
  passwordConfirmation: string;
}

interface FormErrors {
  name?: string;
  email?: string;
  phone?: string;
  password?: string;
  passwordConfirmation?: string;
  terms?: string;
}

const RegisterScreen: React.FC<Props> = ({ navigation }) => {
  const { t } = useTranslation();
  const theme = useTheme() as { theme: AppTheme };
  const { colors, typography, spacing, borderRadius } = theme.theme;
  const { register, isLoading } = useAuth();

  const [form, setForm] = useState<FormData>({
    name: '',
    email: '',
    phone: '',
    password: '',
    passwordConfirmation: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [agreedToTerms, setAgreedToTerms] = useState(false);
  const [errors, setErrors] = useState<FormErrors>({});

  const updateField = (field: keyof FormData, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const validate = (): boolean => {
    const newErrors: FormErrors = {};

    if (!validateName(form.name)) {
      newErrors.name = t('validation.nameRequired', { defaultValue: 'Name must be at least 2 characters' });
    }
    if (!form.email.trim()) {
      newErrors.email = t('validation.emailRequired', { defaultValue: 'Email is required' });
    } else if (!validateEmail(form.email)) {
      newErrors.email = t('validation.emailInvalid', { defaultValue: 'Invalid email address' });
    }
    if (form.phone && !validatePhone(form.phone)) {
      newErrors.phone = t('validation.phoneInvalid', { defaultValue: 'Invalid phone number' });
    }
    const passwordCheck = validatePassword(form.password);
    if (!passwordCheck.valid) {
      newErrors.password = passwordCheck.message;
    }
    if (form.password !== form.passwordConfirmation) {
      newErrors.passwordConfirmation = t('validation.passwordMismatch', { defaultValue: 'Passwords do not match' });
    }
    if (!agreedToTerms) {
      newErrors.terms = t('validation.termsRequired', { defaultValue: 'You must agree to the terms & conditions' });
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleRegister = async () => {
    if (!validate() || isLoading) return;
    try {
      await register({
        name: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim() || undefined,
        password: form.password,
        password_confirmation: form.passwordConfirmation,
      });
    } catch (error: any) {
      Alert.alert(
        t('auth.registerFailed', { defaultValue: 'Registration Failed' }),
        error?.message || t('auth.registerError', { defaultValue: 'Please try again.' }),
      );
    }
  };

  const styles = makeStyles(colors, typography, spacing, borderRadius);

  const renderInput = (
    label: string,
    field: keyof FormData,
    icon: string,
    options?: {
      placeholder?: string;
      secureTextEntry?: boolean;
      showToggle?: boolean;
      isVisible?: boolean;
      onToggle?: () => void;
      keyboardType?: TextInput['props']['keyboardType'];
      autoCapitalize?: TextInput['props']['autoCapitalize'];
    },
  ) => (
    <View style={styles.inputGroup}>
      <Text style={styles.label}>{label}</Text>
      <View style={[styles.inputContainer, errors[field] ? styles.inputError : null]}>
        <Text style={styles.inputIcon}>{icon}</Text>
        <TextInput
          style={styles.input}
          placeholder={options?.placeholder || ''}
          placeholderTextColor={colors.textMuted}
          value={form[field]}
          onChangeText={(text) => updateField(field, text)}
          secureTextEntry={options?.secureTextEntry && !options.isVisible}
          keyboardType={options?.keyboardType || 'default'}
          autoCapitalize={options?.autoCapitalize ?? 'none'}
        />
        {options?.showToggle && (
          <TouchableOpacity onPress={options.onToggle} style={styles.eyeButton}>
            <Text style={styles.eyeIcon}>{options.isVisible ? '👁️' : '🙈'}</Text>
          </TouchableOpacity>
        )}
      </View>
      {errors[field] && <Text style={styles.errorText}>{errors[field]}</Text>}
    </View>
  );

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
        <Text style={styles.title}>
          {t('auth.createAccount', { defaultValue: 'Create Account' })}
        </Text>
        <Text style={styles.subtitle}>
          {t('auth.registerSubtitle', { defaultValue: 'Fill in the details to get started' })}
        </Text>

        {renderInput(
          t('auth.fullName', { defaultValue: 'Full Name' }),
          'name',
          '👤',
          { placeholder: t('auth.fullNamePlaceholder', { defaultValue: 'Enter your full name' }), autoCapitalize: 'words' },
        )}

        {renderInput(
          t('auth.email', { defaultValue: 'Email' }),
          'email',
          '📧',
          { placeholder: t('auth.emailPlaceholder', { defaultValue: 'Enter your email' }), keyboardType: 'email-address' },
        )}

        {renderInput(
          t('auth.phone', { defaultValue: 'Phone (Optional)' }),
          'phone',
          '📱',
          { placeholder: t('auth.phonePlaceholder', { defaultValue: 'Enter your phone number' }), keyboardType: 'phone-pad' },
        )}

        {renderInput(
          t('auth.password', { defaultValue: 'Password' }),
          'password',
          '🔒',
          {
            placeholder: t('auth.passwordPlaceholder', { defaultValue: 'Create a password' }),
            secureTextEntry: true,
            showToggle: true,
            isVisible: showPassword,
            onToggle: () => setShowPassword(!showPassword),
          },
        )}

        {renderInput(
          t('auth.confirmPassword', { defaultValue: 'Confirm Password' }),
          'passwordConfirmation',
          '🔒',
          {
            placeholder: t('auth.confirmPasswordPlaceholder', { defaultValue: 'Re-enter your password' }),
            secureTextEntry: true,
            showToggle: true,
            isVisible: showConfirmPassword,
            onToggle: () => setShowConfirmPassword(!showConfirmPassword),
          },
        )}

        {/* Terms & Conditions */}
        <TouchableOpacity
          style={styles.termsContainer}
          onPress={() => {
            setAgreedToTerms(!agreedToTerms);
            if (errors.terms) setErrors((prev) => ({ ...prev, terms: undefined }));
          }}
          activeOpacity={0.7}
        >
          <View style={[styles.checkbox, agreedToTerms && styles.checkboxChecked]}>
            {agreedToTerms && <Text style={styles.checkmark}>✓</Text>}
          </View>
          <Text style={styles.termsText}>
            {t('auth.agreeToTerms', { defaultValue: 'I agree to the Terms & Conditions and Privacy Policy' })}
          </Text>
        </TouchableOpacity>
        {errors.terms && <Text style={styles.errorText}>{errors.terms}</Text>}

        {/* Register Button */}
        <TouchableOpacity
          style={[styles.registerButton, isLoading && styles.registerButtonDisabled]}
          onPress={handleRegister}
          disabled={isLoading}
          activeOpacity={0.8}
        >
          {isLoading ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text style={styles.registerButtonText}>
              {t('auth.register', { defaultValue: 'Register' })}
            </Text>
          )}
        </TouchableOpacity>

        {/* Login Link */}
        <View style={styles.loginContainer}>
          <Text style={styles.loginText}>
            {t('auth.haveAccount', { defaultValue: 'Already have an account? ' })}
          </Text>
          <TouchableOpacity onPress={() => navigation.navigate('Login')}>
            <Text style={styles.loginLink}>
              {t('auth.login', { defaultValue: 'Login' })}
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
      paddingTop: spacing.xl,
      paddingBottom: spacing['3xl'],
    },
    title: {
      fontFamily: typography.fontFamily.bold,
      fontSize: typography.fontSize['2xl'],
      color: colors.text,
      marginBottom: spacing.xs,
    },
    subtitle: {
      fontFamily: typography.fontFamily.regular,
      fontSize: typography.fontSize.base,
      color: colors.textSecondary,
      marginBottom: spacing.xl,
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
    termsContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: spacing.xl,
      marginTop: spacing.sm,
    },
    checkbox: {
      width: 22,
      height: 22,
      borderRadius: borderRadius.sm,
      borderWidth: 2,
      borderColor: colors.border,
      justifyContent: 'center',
      alignItems: 'center',
      marginRight: spacing.sm,
    },
    checkboxChecked: {
      backgroundColor: colors.primary,
      borderColor: colors.primary,
    },
    checkmark: {
      color: '#FFFFFF',
      fontSize: 14,
      fontWeight: 'bold',
    },
    termsText: {
      flex: 1,
      fontFamily: typography.fontFamily.regular,
      fontSize: typography.fontSize.sm,
      color: colors.textSecondary,
    },
    registerButton: {
      backgroundColor: colors.primary,
      borderRadius: borderRadius.lg,
      height: 52,
      justifyContent: 'center',
      alignItems: 'center',
    },
    registerButtonDisabled: {
      opacity: 0.7,
    },
    registerButtonText: {
      fontFamily: typography.fontFamily.semiBold,
      fontSize: typography.fontSize.md,
      color: '#FFFFFF',
    },
    loginContainer: {
      flexDirection: 'row',
      justifyContent: 'center',
      marginTop: spacing.xl,
    },
    loginText: {
      fontFamily: typography.fontFamily.regular,
      fontSize: typography.fontSize.base,
      color: colors.textSecondary,
    },
    loginLink: {
      fontFamily: typography.fontFamily.semiBold,
      fontSize: typography.fontSize.base,
      color: colors.primary,
    },
  });

export default RegisterScreen;
