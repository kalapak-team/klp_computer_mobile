import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useTranslation } from 'react-i18next';
import { CartStackParamList } from '../../navigation/types';
import { useTheme } from '../../hooks/useTheme';
import { userService } from '../../api/services/userService';
import { AppTheme } from '../../theme/lightTheme';

type Props = NativeStackScreenProps<CartStackParamList, 'AddressSelect'>;

const AddressSelectScreen: React.FC<Props> = ({ navigation }) => {
  const { t } = useTranslation();
  const theme = useTheme() as { theme: AppTheme };
  const { colors, typography, spacing, borderRadius } = theme.theme;
  const [addresses, setAddresses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedId, setSelectedId] = useState<number | null>(null);

  useEffect(() => {
    loadAddresses();
  }, []);

  const loadAddresses = async () => {
    try {
      setLoading(true);
      const response = await userService.getAddresses();
      setAddresses(response.data || []);
    } catch (error) {
      console.error('Failed to load addresses:', error);
    } finally {
      setLoading(false);
    }
  };

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background,
    },
    loadingContainer: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
    },
    addressItem: {
      padding: spacing.md,
      marginHorizontal: spacing.md,
      marginTop: spacing.sm,
      backgroundColor: colors.surface,
      borderRadius: borderRadius.md,
      borderWidth: 2,
      borderColor: 'transparent',
    },
    selectedItem: {
      borderColor: colors.primary,
    },
    label: {
      fontSize: typography.sizes.sm,
      fontWeight: '600',
      color: colors.primary,
      marginBottom: 4,
    },
    addressText: {
      fontSize: typography.sizes.md,
      color: colors.text,
      lineHeight: 22,
    },
    addButton: {
      margin: spacing.md,
      padding: spacing.md,
      backgroundColor: colors.primary,
      borderRadius: borderRadius.md,
      alignItems: 'center',
    },
    addButtonText: {
      color: '#FFFFFF',
      fontSize: typography.sizes.md,
      fontWeight: '600',
    },
    emptyText: {
      textAlign: 'center',
      marginTop: spacing.xl,
      fontSize: typography.sizes.md,
      color: colors.textSecondary,
    },
  });

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {addresses.length === 0 ? (
        <Text style={styles.emptyText}>{t('No addresses found')}</Text>
      ) : (
        <FlatList
          data={addresses}
          keyExtractor={(item) => item.id.toString()}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={[
                styles.addressItem,
                selectedId === item.id && styles.selectedItem,
              ]}
              onPress={() => setSelectedId(item.id)}
            >
              <Text style={styles.label}>{item.label}</Text>
              <Text style={styles.addressText}>
                {item.address_line_1}
                {item.address_line_2 ? `\n${item.address_line_2}` : ''}
                {`\n${item.city}, ${item.state} ${item.postal_code}`}
              </Text>
            </TouchableOpacity>
          )}
        />
      )}
      <TouchableOpacity
        style={styles.addButton}
        onPress={() => navigation.navigate('AddAddress')}
      >
        <Text style={styles.addButtonText}>{t('Add New Address')}</Text>
      </TouchableOpacity>
    </View>
  );
};

export default AddressSelectScreen;
