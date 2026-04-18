import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTheme } from '../../hooks/useTheme';
import { ProductSpecification } from '../../types/product';

interface ProductSpecTableProps {
  specifications: ProductSpecification[];
}

const ProductSpecTable: React.FC<ProductSpecTableProps> = ({ specifications }) => {
  const { theme } = useTheme();
  const groups = specifications.reduce((acc, spec) => {
    const group = spec.group || 'General';
    if (!acc[group]) acc[group] = [];
    acc[group].push(spec);
    return acc;
  }, {} as Record<string, ProductSpecification[]>);

  return (
    <View style={styles.container}>
      {Object.entries(groups).map(([groupName, specs]) => (
        <View key={groupName} style={styles.group}>
          <Text style={[styles.groupTitle, { color: theme.colors.text }]}>{groupName}</Text>
          {specs.map((spec, i) => (
            <View key={spec.id} style={[styles.row, { backgroundColor: i % 2 === 0 ? theme.colors.surfaceVariant : 'transparent' }]}>
              <Text style={[styles.key, { color: theme.colors.textSecondary }]}>{spec.key}</Text>
              <Text style={[styles.value, { color: theme.colors.text }]}>{spec.value}</Text>
            </View>
          ))}
        </View>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { padding: 16 },
  group: { marginBottom: 16 },
  groupTitle: { fontSize: 16, fontFamily: 'Inter_600SemiBold', marginBottom: 8 },
  row: { flexDirection: 'row', paddingVertical: 10, paddingHorizontal: 12, borderRadius: 6 },
  key: { flex: 1, fontSize: 13, fontFamily: 'Inter_400Regular' },
  value: { flex: 1.5, fontSize: 13, fontFamily: 'Inter_500Medium' },
});

export default ProductSpecTable;
