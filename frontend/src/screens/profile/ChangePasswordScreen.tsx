import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useTranslation } from 'react-i18next';
import { ProfileStackParamList } from '../../navigation/types';
import { useTheme } from '../../hooks/useTheme';
import { userService } from '../../api/services/userService';
import { AppTheme } from '../../theme/lightTheme';

type Props = NativeStackScreenProps<ProfileStackParamList, 'ChangePassword'>;

const REQUIREMENTS = [
  { key: 'min', label: 'At least 8 characters', test: (p: string) => p.length >= 8 },
  { key: 'upper', label: 'One uppercase letter', test: (p: string) => /[A-Z]/.test(p) },
  { key: 'lower', label: 'One lowercase letter', test: (p: string) => /[a-z]/.test(p) },
  { key: 'number', label: 'One number', test: (p: string) => /\d/.test(p) },
];

const ChangePasswordScreen: React.FC<Props> = ({ navigation }) => {
  const { t } = useTranslation();
  const theme = useTheme() as { theme: AppTheme };
  const { colors, typography, spacing, borderRadius } = theme.theme;

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const allMet = REQUIREMENTS.every((r) => r.test(newPassword));
  const passwordsMatch = newPassword === confirmPassword && confirmPassword.length > 0;

  const handleSave = async () => {
    if (!currentPassword) {
      Alert.alert(t('common.error'), t('password.currentRequired', { defaultValue: 'Current password is required' }));
      return;
    }
    if (!allMet) {
      Alert.alert(t('common.error'), t('password.requirements', { defaultValue: 'Password does not meet requirements' }));
      return;
    }
    if (!passwordsMatch) {
      Alert.alert(t('common.error'), t('password.mismatch', { defaultValue: 'Passwords do not match' }));
      return;
    }
    setIsSaving(true);
    try {
      await userService.changePassword({
        current_password: currentPassword,
        password: newPassword,
        password_confirmation: confirmPassword,
      });
      Alert.alert(t('common.success', { defaultValue: 'Success' }), t('password.changed', { defaultValue: 'Password changed successfully' }));
      navigation.goBack();
    } catch (err: any) {
      Alert.alert(t('common.error'), err?.response?.data?.message || t('password.changeError', { defaultValue: 'Failed to change password' }));
    } finally {
      setIsSaving(false);
    }
  };

  const renderPasswordInput = (label: string, value: string, onChangeText: (v: string) => void, show: boolean, toggleShow: () => void) => (
    <View style={styles.inputGroup}>
      <Text style={[styles.inputLabel, { color: colors.text, ...typography.caption }]}>{label}</Text>
      <View style={[styles.inputRow, { borderColor: colors.border, borderRadius: borderRadius.md, backgroundColor: colors.surfaceVariant }]}>
        <TextInput
          style={[styles.input, { color: colors.text, ...typography.body }]}
          value={value}
          onChangeText={onChangeText}
          secureTextEntry={!show}
          placeholder="••••••••"
          placeholderTextColor={colors.textMuted}
        />
        <TouchableOpacity style={styles.eyeBtn} onPress={toggleShow}>
          <Text style={{ color: colors.textSecondary }}>{show ? '🙈' : '👁'}</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {renderPasswordInput(
          t('password.current', { defaultValue: 'Current Password' }),
          currentPassword, setCurrentPassword, showCurrent, () => setShowCurrent(!showCurrent),
        )}
        {renderPasswordInput(
          t('password.new', { defaultValue: 'New Password' }),
          newPassword, setNewPassword, showNew, () => setShowNew(!showNew),
        )}
        {renderPasswordInput(
          t('password.confirm', { defaultValue: 'Confirm New Password' }),
          confirmPassword, setConfirmPassword, showConfirm, () => setShowConfirm(!showConfirm),
        )}

        {/* Requirements */}
        <View style={[styles.requirementsCard, { backgroundColor: colors.surfaceVariant, borderRadius: borderRadius.lg }]}>
          <Text style={[styles.requirementsTitle, { color: colors.text, ...typography.caption }]}>
            {t('password.requirementsTitle', { defaultValue: 'Password Requirements' })}
          </Text>
          {REQUIREMENTS.map((req) => {
            const met = req.test(newPassword);
            return (
              <View key={req.key} style={styles.requirementRow}>
                <Text style={[styles.requirementIcon, { color: met ? colors.success : colors.textMuted }]}>
                  {met ? '✓' : '○'}
                </Text>
                <Text style={[styles.requirementText, { color: met ? colors.success : colors.textSecondary, ...typography.caption }]}>
                  {req.label}
                </Text>
              </View>
            );
          })}
          {confirmPassword.length > 0 && (
            <View style={styles.requirementRow}>
              <Text style={[styles.requirementIcon, { color: passwordsMatch ? colors.success : colors.error }]}>
                {passwordsMatch ? '✓' : '✗'}
              </Text>
              <Text style={[styles.requirementText, { color: passwordsMatch ? colors.success : colors.error, ...typography.caption }]}>
                {t('password.match', { defaultValue: 'Passwords match' })}
              </Text>
            </View>
          )}
        </View>
      </ScrollView>

      <View style={[styles.bottomBar, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <TouchableOpacity
          style={[styles.saveBtn, { backgroundColor: allMet && passwordsMatch ? colors.primary : colors.textMuted, borderRadius: borderRadius.lg }]}
          onPress={handleSave}
          disabled={isSaving || !allMet || !passwordsMatch}
        >
          {isSaving ? (
            <ActivityIndicator color="#FFF" />
          ) : (
            <Text style={[styles.saveBtnText, { color: '#FFF', ...typography.button }]}>
              {t('common.save', { defaultValue: 'Save' })}
            </Text>
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  scrollContent: { padding: 16, paddingBottom: 100 },
  inputGroup: { marginBottom: 16 },
  inputLabel: { marginBottom: 6, fontWeight: '600' },
  inputRow: { flexDirection: 'row', alignItems: 'center', borderWidth: 1 },
  input: { flex: 1, paddingHorizontal: 14, paddingVertical: 12 },
  eyeBtn: { paddingHorizontal: 12 },
  requirementsCard: { padding: 16, marginTop: 8 },
  requirementsTitle: { fontWeight: '700', marginBottom: 8 },
  requirementRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 6 },
  requirementIcon: { fontSize: 14, marginRight: 8, width: 16, textAlign: 'center' },
  requirementText: {},
  bottomBar: { position: 'absolute', bottom: 0, left: 0, right: 0, padding: 16, borderTopWidth: 1 },
  saveBtn: { paddingVertical: 14, alignItems: 'center' },
  saveBtnText: { fontWeight: '700' },
});

export default ChangePasswordScreen;
