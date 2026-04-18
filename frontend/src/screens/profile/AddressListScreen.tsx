import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  RefreshControl,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useTranslation } from 'react-i18next';
import { ProfileStackParamList } from '../../navigation/types';
import { useTheme } from '../../hooks/useTheme';
import { Address } from '../../types/user';
import { userService } from '../../api/services/userService';
import { AppTheme } from '../../theme/lightTheme';

type Props = NativeStackScreenProps<ProfileStackParamList, 'AddressList'>;

const AddressListScreen: React.FC<Props> = ({ navigation }) => {
  const { t } = useTranslation();
  const theme = useTheme() as { theme: AppTheme };
  const { colors, typography, spacing, borderRadius } = theme.theme;

  const [addresses, setAddresses] = useState<Address[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchAddresses = useCallback(async () => {
    try {
      const response = await userService.getAddresses();
      setAddresses(response.data.data ?? []);
    } catch { /* ignore */ } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAddresses();
  }, [fetchAddresses]);

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      fetchAddresses();
    });
    return unsubscribe;
  }, [navigation, fetchAddresses]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await fetchAddresses();
    setRefreshing(false);
  }, [fetchAddresses]);

  const handleDelete = (address: Address) => {
    Alert.alert(
      t('address.deleteTitle', { defaultValue: 'Delete Address' }),
      t('address.deleteMessage', { defaultValue: 'Are you sure you want to delete this address?' }),
      [
        { text: t('common.cancel'), style: 'cancel' },
        {
          text: t('common.delete', { defaultValue: 'Delete' }),
          style: 'destructive',
          onPress: async () => {
            try {
              await userService.deleteAddress(address.id);
              setAddresses((prev) => prev.filter((a) => a.id !== address.id));
            } catch {
              Alert.alert(t('common.error'), t('address.deleteError', { defaultValue: 'Failed to delete' }));
            }
          },
        },
      ],
    );
  };

  const handleSetDefault = async (id: string) => {
    try {
      await userService.setDefaultAddress(id);
      setAddresses((prev) =>
        prev.map((a) => ({ ...a, is_default: a.id === id })),
      );
    } catch {
      Alert.alert(t('common.error'), t('address.defaultError', { defaultValue: 'Failed to set default' }));
    }
  };

  const renderAddress = ({ item }: { item: Address }) => (
    <View style={[styles.card, { backgroundColor: colors.surface, borderRadius: borderRadius.lg, borderColor: item.is_default ? colors.primary : colors.border }]}>
      <View style={styles.cardHeader}>
        <View style={styles.badges}>
          {item.label && (
            <View style={[styles.labelBadge, { backgroundColor: colors.primary + '15', borderRadius: borderRadius.sm }]}>
              <Text style={[styles.labelText, { color: colors.primary, ...typography.caption }]}>{item.label}</Text>
            </View>
          )}
          {item.is_default && (
            <View style={[styles.defaultBadge, { backgroundColor: colors.success + '15', borderRadius: borderRadius.sm }]}>
              <Text style={[styles.defaultText, { color: colors.success, ...typography.caption }]}>
                {t('address.default', { defaultValue: 'Default' })}
              </Text>
            </View>
          )}
        </View>
      </View>
      <Text style={[styles.addressName, { color: colors.text, ...typography.body }]}>{item.name}</Text>
      <Text style={[styles.addressPhone, { color: colors.textSecondary, ...typography.caption }]}>{item.phone}</Text>
      <Text style={[styles.addressLine, { color: colors.textSecondary, ...typography.caption }]}>
        {item.address_line}, {item.city}{item.state ? `, ${item.state}` : ''}
      </Text>
      <View style={styles.cardActions}>
        {!item.is_default && (
          <TouchableOpacity style={[styles.actionBtn, { borderColor: colors.primary, borderRadius: borderRadius.md }]} onPress={() => handleSetDefault(item.id)}>
            <Text style={[styles.actionBtnText, { color: colors.primary, ...typography.caption }]}>
              {t('address.setDefault', { defaultValue: 'Set Default' })}
            </Text>
          </TouchableOpacity>
        )}
        <TouchableOpacity
          style={[styles.actionBtn, { borderColor: colors.primary, borderRadius: borderRadius.md }]}
          onPress={() => navigation.navigate('AddAddress', { address: item })}
        >
          <Text style={[styles.actionBtnText, { color: colors.primary, ...typography.caption }]}>
            {t('common.edit', { defaultValue: 'Edit' })}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.actionBtn, { borderColor: colors.error, borderRadius: borderRadius.md }]}
          onPress={() => handleDelete(item)}
        >
          <Text style={[styles.actionBtnText, { color: colors.error, ...typography.caption }]}>
            {t('common.delete', { defaultValue: 'Delete' })}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  if (isLoading) {
    return (
      <View style={[styles.centered, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <FlatList
        data={addresses}
        keyExtractor={(item) => item.id}
        renderItem={renderAddress}
        contentContainerStyle={[styles.listContent, addresses.length === 0 && styles.emptyList]}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyIcon}>📍</Text>
            <Text style={[styles.emptyTitle, { color: colors.text, ...typography.subtitle }]}>
              {t('address.noAddresses', { defaultValue: 'No addresses' })}
            </Text>
            <Text style={[styles.emptySubtitle, { color: colors.textSecondary, ...typography.body }]}>
              {t('address.addFirst', { defaultValue: 'Add your first delivery address' })}
            </Text>
          </View>
        }
      />
      {/* FAB */}
      <TouchableOpacity
        style={[styles.fab, { backgroundColor: colors.primary, borderRadius: 28 }]}
        onPress={() => navigation.navigate('AddAddress', {})}
      >
        <Text style={styles.fabIcon}>+</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  listContent: { padding: 16 },
  emptyList: { flexGrow: 1 },
  card: { padding: 16, marginBottom: 12, borderWidth: 1 },
  cardHeader: { flexDirection: 'row', marginBottom: 8 },
  badges: { flexDirection: 'row', gap: 6 },
  labelBadge: { paddingHorizontal: 8, paddingVertical: 2 },
  labelText: { fontWeight: '600' },
  defaultBadge: { paddingHorizontal: 8, paddingVertical: 2 },
  defaultText: { fontWeight: '600' },
  addressName: { fontWeight: '600', marginBottom: 2 },
  addressPhone: { marginBottom: 2 },
  addressLine: { marginBottom: 12 },
  cardActions: { flexDirection: 'row', gap: 8 },
  actionBtn: { paddingHorizontal: 12, paddingVertical: 6, borderWidth: 1 },
  actionBtnText: { fontWeight: '600' },
  emptyContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 32 },
  emptyIcon: { fontSize: 48, marginBottom: 12 },
  emptyTitle: { marginBottom: 8 },
  emptySubtitle: { textAlign: 'center' },
  fab: { position: 'absolute', bottom: 24, right: 24, width: 56, height: 56, justifyContent: 'center', alignItems: 'center', elevation: 4, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.25, shadowRadius: 4 },
  fabIcon: { fontSize: 28, color: '#FFF', fontWeight: '300', marginTop: -2 },
});

export default AddressListScreen;
