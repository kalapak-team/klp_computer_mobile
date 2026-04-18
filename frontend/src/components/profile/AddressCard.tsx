import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useTheme } from '../../hooks/useTheme';

interface Address {
  id: string;
  label?: string;
  receiver_name: string;
  phone: string;
  address_line1: string;
  city?: string;
  province?: string;
  is_default: boolean;
}

interface AddressCardProps {
  address: Address;
  onPress?: () => void;
  onEdit?: () => void;
  onDelete?: () => void;
  selectable?: boolean;
  selected?: boolean;
}

const AddressCard: React.FC<AddressCardProps> = ({ address, onPress, onEdit, onDelete, selectable, selected }) => {
  const { theme } = useTheme();
  return (
    <TouchableOpacity onPress={onPress} disabled={!onPress && !selectable}
      style={[styles.container, {
        backgroundColor: theme.colors.surface, borderColor: selected ? theme.colors.primary : theme.colors.border,
        borderWidth: selected ? 2 : 1,
      }]}>
      <View style={styles.header}>
        <View style={styles.labelRow}>
          {address.label && <View style={[styles.label, { backgroundColor: theme.colors.primary + '15' }]}>
            <Text style={{ color: theme.colors.primary, fontSize: 11, fontFamily: 'Inter_600SemiBold' }}>{address.label}</Text>
          </View>}
          {address.is_default && <View style={[styles.label, { backgroundColor: theme.colors.success + '15' }]}>
            <Text style={{ color: theme.colors.success, fontSize: 11, fontFamily: 'Inter_600SemiBold' }}>Default</Text>
          </View>}
        </View>
        <View style={styles.actions}>
          {onEdit && <TouchableOpacity onPress={onEdit}><Text style={{ color: theme.colors.primary, fontSize: 13 }}>Edit</Text></TouchableOpacity>}
          {onDelete && <TouchableOpacity onPress={onDelete} style={{ marginLeft: 12 }}><Text style={{ color: theme.colors.error, fontSize: 13 }}>Delete</Text></TouchableOpacity>}
        </View>
      </View>
      <Text style={[styles.name, { color: theme.colors.text }]}>{address.receiver_name}</Text>
      <Text style={[styles.phone, { color: theme.colors.textSecondary }]}>{address.phone}</Text>
      <Text style={[styles.address, { color: theme.colors.textSecondary }]}>
        {[address.address_line1, address.city, address.province].filter(Boolean).join(', ')}
      </Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: { borderRadius: 12, padding: 14, marginHorizontal: 16, marginBottom: 10 },
  header: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  labelRow: { flexDirection: 'row' },
  label: { borderRadius: 4, paddingHorizontal: 8, paddingVertical: 2, marginRight: 6 },
  actions: { flexDirection: 'row' },
  name: { fontSize: 15, fontFamily: 'Inter_600SemiBold', marginBottom: 2 },
  phone: { fontSize: 13, marginBottom: 4 },
  address: { fontSize: 13, lineHeight: 20 },
});

export default AddressCard;
