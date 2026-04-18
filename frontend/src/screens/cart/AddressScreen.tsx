import React, { useState, useEffect } from 'react';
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
import { CartStackParamList } from '../../navigation/types';
import { useTheme } from '../../hooks/useTheme';
import { userService } from '../../api/services/userService';
import { AppTheme } from '../../theme/lightTheme';

type Props = NativeStackScreenProps<CartStackParamList, 'AddAddress'>;

const LABELS = ['Home', 'Office', 'Other'];

const AddressScreen: React.FC<Props> = ({ route, navigation }) => {
  const { t } = useTranslation();
  const theme = useTheme() as { theme: AppTheme };
  const { colors, typography, spacing, borderRadius } = theme.theme;

  const editAddress = (route.params as any)?.address;

  const [label, setLabel] = useState(editAddress?.label || 'Home');
  const [name, setName] = useState(editAddress?.name || '');
  const [phone, setPhone] = useState(editAddress?.phone || '');
  const [province, setProvince] = useState(editAddress?.state || '');
  const [city, setCity] = useState(editAddress?.city || '');
  const [district, setDistrict] = useState('');
  const [addressLine1, setAddressLine1] = useState(editAddress?.address_line || '');
  const [addressLine2, setAddressLine2] = useState('');
  const [postalCode, setPostalCode] = useState(editAddress?.postal_code || '');
  const [isSaving, setIsSaving] = useState(false);

  const handleSave = async () => {
    if (!name.trim() || !phone.trim() || !city.trim() || !addressLine1.trim()) {
      Alert.alert(t('common.error'), t('address.fillRequired', { defaultValue: 'Please fill in all required fields' }));
      return;
    }
    setIsSaving(true);
    try {
      const data = {
        label,
        name: name.trim(),
        phone: phone.trim(),
        state: province.trim(),
        city: city.trim(),
        address_line: [addressLine1.trim(), addressLine2.trim(), district.trim()].filter(Boolean).join(', '),
        postal_code: postalCode.trim(),
        country: 'Cambodia',
      };
      if (editAddress?.id) {
        await userService.updateAddress(editAddress.id, data);
      } else {
        await userService.addAddress(data);
      }
      navigation.goBack();
    } catch (err: any) {
      Alert.alert(t('common.error'), err?.response?.data?.message || t('address.saveError', { defaultValue: 'Failed to save address' }));
    } finally {
      setIsSaving(false);
    }
  };

  const renderInput = (labelText: string, value: string, onChangeText: (v: string) => void, options?: { placeholder?: string; keyboardType?: any; required?: boolean }) => (
    <View style={styles.inputGroup}>
      <Text style={[styles.inputLabel, { color: colors.text, ...typography.caption }]}>
        {labelText}{options?.required !== false ? ' *' : ''}
      </Text>
      <TextInput
        style={[styles.input, { color: colors.text, borderColor: colors.border, borderRadius: borderRadius.md, backgroundColor: colors.surfaceVariant, ...typography.body }]}
        value={value}
        onChangeText={onChangeText}
        placeholder={options?.placeholder}
        placeholderTextColor={colors.textMuted}
        keyboardType={options?.keyboardType}
      />
    </View>
  );

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Label */}
        <View style={styles.inputGroup}>
          <Text style={[styles.inputLabel, { color: colors.text, ...typography.caption }]}>{t('address.label', { defaultValue: 'Label' })}</Text>
          <View style={styles.chipRow}>
            {LABELS.map((l) => (
              <TouchableOpacity
                key={l}
                style={[styles.chip, {
                  backgroundColor: label === l ? colors.primary : colors.surfaceVariant,
                  borderRadius: borderRadius.full,
                }]}
                onPress={() => setLabel(l)}
              >
                <Text style={[styles.chipText, { color: label === l ? '#FFF' : colors.text, ...typography.caption }]}>{l}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {renderInput(t('address.receiverName', { defaultValue: 'Receiver Name' }), name, setName)}
        {renderInput(t('address.phone', { defaultValue: 'Phone' }), phone, setPhone, { keyboardType: 'phone-pad' })}
        {renderInput(t('address.province', { defaultValue: 'Province' }), province, setProvince, { required: false })}
        {renderInput(t('address.city', { defaultValue: 'City' }), city, setCity)}
        {renderInput(t('address.district', { defaultValue: 'District' }), district, setDistrict, { required: false })}
        {renderInput(t('address.addressLine1', { defaultValue: 'Address Line 1' }), addressLine1, setAddressLine1)}
        {renderInput(t('address.addressLine2', { defaultValue: 'Address Line 2' }), addressLine2, setAddressLine2, { required: false })}
        {renderInput(t('address.postalCode', { defaultValue: 'Postal Code' }), postalCode, setPostalCode, { keyboardType: 'numeric', required: false })}
      </ScrollView>

      <View style={[styles.bottomBar, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <TouchableOpacity
          style={[styles.saveBtn, { backgroundColor: colors.primary, borderRadius: borderRadius.lg }]}
          onPress={handleSave}
          disabled={isSaving}
        >
          {isSaving ? (
            <ActivityIndicator color="#FFF" />
          ) : (
            <Text style={[styles.saveBtnText, { color: '#FFF', ...typography.button }]}>
              {editAddress ? t('common.update', { defaultValue: 'Update' }) : t('common.save', { defaultValue: 'Save' })}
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
  input: { borderWidth: 1, paddingHorizontal: 14, paddingVertical: 12 },
  chipRow: { flexDirection: 'row', gap: 8 },
  chip: { paddingHorizontal: 16, paddingVertical: 8 },
  chipText: { fontWeight: '600' },
  bottomBar: { position: 'absolute', bottom: 0, left: 0, right: 0, padding: 16, borderTopWidth: 1 },
  saveBtn: { paddingVertical: 14, alignItems: 'center' },
  saveBtnText: { fontWeight: '700' },
});

export default AddressScreen;
