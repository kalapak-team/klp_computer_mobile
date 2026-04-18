import React from 'react';
import { View, Text, FlatList, StyleSheet } from 'react-native';
import { useTheme } from '../../hooks/useTheme';
import { Product } from '../../types/product';
import ProductCard from '../product/ProductCard';

interface FeaturedProductsProps {
  products: Product[];
  onProductPress: (product: Product) => void;
  onAddToCart?: (product: Product) => void;
}

const FeaturedProducts: React.FC<FeaturedProductsProps> = ({ products, onProductPress, onAddToCart }) => {
  const { theme } = useTheme();
  return (
    <View style={styles.container}>
      <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>Featured Products</Text>
      <FlatList
        data={products} numColumns={2}
        contentContainerStyle={styles.list} scrollEnabled={false}
        keyExtractor={(item) => item.id}
        columnWrapperStyle={styles.row}
        renderItem={({ item }) => (
          <ProductCard product={item} onPress={() => onProductPress(item)} onAddToCart={() => onAddToCart?.(item)} />
        )}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { marginBottom: 20 },
  sectionTitle: { fontSize: 18, fontFamily: 'Inter_600SemiBold', marginHorizontal: 16, marginBottom: 12 },
  list: { paddingHorizontal: 12 },
  row: { justifyContent: 'space-between' },
});

export default FeaturedProducts;
