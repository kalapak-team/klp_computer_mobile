import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useTheme } from '../../hooks/useTheme';
import { ProductVariant } from '../../types/product';

interface ProductVariantSelectorProps {
  variants: ProductVariant[];
  selectedVariant?: ProductVariant;
  onSelectVariant: (variant: ProductVariant) => void;
}

const ProductVariantSelector: React.FC<ProductVariantSelectorProps> = ({ variants, selectedVariant, onSelectVariant }) => {
  const { theme } = useTheme();
  const attributes = variants.reduce((acc, v) => {
    const attrs = typeof v.attributes === 'string' ? JSON.parse(v.attributes) : (v.attributes || {});
    Object.entries(attrs).forEach(([key]) => { if (!acc.includes(key)) acc.push(key); });
    return acc;
  }, [] as string[]);

  return (
    <View style={styles.container}>
      {attributes.map((attr) => {
        const values = [...new Set(variants.map((v) => {
            const attrs = typeof v.attributes === 'string' ? JSON.parse(v.attributes) : (v.attributes || {});
            return attrs[attr];
          }).filter(Boolean))];
        return (
          <View key={attr} style={styles.group}>
            <Text style={[styles.label, { color: theme.colors.textSecondary }]}>{attr}</Text>
            <View style={styles.options}>
              {values.map((value) => {
                const isSelected = (() => {
                  if (!selectedVariant?.attributes) return false;
                  const attrs = typeof selectedVariant.attributes === 'string' ? JSON.parse(selectedVariant.attributes) : selectedVariant.attributes;
                  return attrs[attr] === value;
                })();
                return (
                  <TouchableOpacity key={value} onPress={() => {
                    const match = variants.find((v) => {
                      const attrs = typeof v.attributes === 'string' ? JSON.parse(v.attributes) : (v.attributes || {});
                      return attrs[attr] === value && v.is_active;
                    });
                    if (match) onSelectVariant(match);
                  }} style={[styles.option, {
                    backgroundColor: isSelected ? theme.colors.primary : theme.colors.surfaceVariant,
                    borderColor: isSelected ? theme.colors.primary : theme.colors.border,
                  }]}>
                    <Text style={[styles.optionText, { color: isSelected ? '#FFF' : theme.colors.text }]}>{value}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { padding: 16 },
  group: { marginBottom: 14 },
  label: { fontSize: 13, fontFamily: 'Inter_500Medium', marginBottom: 8, textTransform: 'capitalize' },
  options: { flexDirection: 'row', flexWrap: 'wrap' },
  option: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 8, borderWidth: 1, marginRight: 8, marginBottom: 8 },
  optionText: { fontSize: 13, fontFamily: 'Inter_500Medium' },
});

export default ProductVariantSelector;
