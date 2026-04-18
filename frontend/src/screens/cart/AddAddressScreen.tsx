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
import { CartStackParamList } from '../../navigation/types';
import { useTheme } from '../../hooks/useTheme';
import { userService } from '../../api/services/userService';
import { AppTheme } from '../../theme/lightTheme';

type Props = NativeStackScreenProps<CartStackParamList, 'AddAddress'>;

const LABELS = ['Home', 'Office', 'Other'];

const AddAddressScreen: React.FC<Props> = ({ navigation }) => {
  const { t } = useTranslation();
  const theme = useTheme() as { theme: AppTheme };
  const { colors, typography, spacing, borderRadius } = theme.theme;

  const [label, setLabel] = useState('Home');
  const [addressLine1, setAddressLine1] = useState('');
  const [addressLine2, setAddressLine2] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSave = async () => {
    if (!addressLine1 || !city || !state || !postalCode) {
      Alert.alert(t('Error'), t('Please fill in all required fields'));
      return;
    }
    try {
      setLoading(true);
      await userService.addAddress({
        label,
        address_line_1: addressLine1,
        address_line_2: addressLine2,
        city,
        state,
        postal_code: postalCode,
        phone,
      });
      navigation.goBack();
    } catch (error) {
      Alert.alert(t('Error'), t('Failed to save address'));
    } finally {
      setLoading(false);
    }
  };

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background,
    },
    scrollContent: {
      padding: spacing.md,
    },
    labelContainer: {
      flexDirection: 'row',
      marginBottom: spacing.md,
    },
    labelButton: {
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.sm,
      borderRadius: borderRadius.full,
      backgroundColor: colors.surface,
      marginRight: spacing.sm,
    },
    labelButtonActive: {
      backgroundColor: colors.primary,
    },
    labelText: {
      fontSize: typography.sizes.sm,
      color: colors.text,
    },
    labelTextActive: {
      color: '#FFFFFF',
    },
    input: {
      backgroundColor: colors.surface,
      borderRadius: borderRadius.md,
      padding: spacing.md,
      fontSize: typography.sizes.md,
      color: colors.text,
      marginBottom: spacing.sm,
    },
    saveButton: {
      backgroundColor: colors.primary,
      padding: spacing.md,
      borderRadius: borderRadius.md,
      alignItems: 'center',
      marginTop: spacing.md,
    },
    saveButtonText: {
      color: '#FFFFFF',
      fontSize: typography.sizes.md,
      fontWeight: '600',
    },
  });

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.labelContainer}>
          {LABELS.map((l) => (
            <TouchableOpacity
              key={l}
              style={[styles.labelButton, label === l && styles.labelButtonActive]}
              onPress={() => setLabel(l)}
            >
              <Text style={[styles.labelText, label === l && styles.labelTextActive]}>
                {l}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
        <TextInput
          style={styles.input}
          placeholder={t('Address Line 1 *')}
          placeholderTextColor={colors.textSecondary}
          value={addressLine1}
          onChangeText={setAddressLine1}
        />
        <TextInput
          style={styles.input}
          placeholder={t('Address Line 2')}
          placeholderTextColor={colors.textSecondary}
          value={addressLine2}
          onChangeText={setAddressLine2}
        />
        <TextInput
          style={styles.input}
          placeholder={t('City *')}
          placeholderTextColor={colors.textSecondary}
          value={city}
          onChangeText={setCity}
        />
        <TextInput
          style={styles.input}
          placeholder={t('State *')}
          placeholderTextColor={colors.textSecondary}
          value={state}
          onChangeText={setState}
        />
        <TextInput
          style={styles.input}
          placeholder={t('Postal Code *')}
          placeholderTextColor={colors.textSecondary}
          value={postalCode}
          onChangeText={setPostalCode}
          keyboardType="numeric"
        />
        <TextInput
          style={styles.input}
          placeholder={t('Phone')}
          placeholderTextColor={colors.textSecondary}
          value={phone}
          onChangeText={setPhone}
          keyboardType="phone-pad"
        />
        <TouchableOpacity
          style={styles.saveButton}
          onPress={handleSave}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text style={styles.saveButtonText}>{t('Save Address')}</Text>
          )}
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
};

export default AddAddressScreen;
