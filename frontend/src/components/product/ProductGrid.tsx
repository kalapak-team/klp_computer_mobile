import React from 'react';
import { FlatList, StyleSheet, View } from 'react-native';
import { Product } from '../../types/product';
import ProductCard from './ProductCard';
import ProductCardSkeleton from './ProductCardSkeleton';
import EmptyState from '../common/EmptyState';

interface ProductGridProps {
  products: Product[];
  loading?: boolean;
  onProductPress: (product: Product) => void;
  onEndReached?: () => void;
  onRefresh?: () => void;
  refreshing?: boolean;
  ListHeaderComponent?: React.ReactElement;
}

const ProductGrid: React.FC<ProductGridProps> = ({ products, loading = false, onProductPress, onEndReached, onRefresh, refreshing, ListHeaderComponent }) => {
  if (loading && products.length === 0) {
    return (
      <FlatList
        data={[1, 2, 3, 4, 5, 6]}
        numColumns={2} contentContainerStyle={styles.list}
        columnWrapperStyle={styles.row}
        keyExtractor={(item) => String(item)}
        ListHeaderComponent={ListHeaderComponent}
        renderItem={() => <ProductCardSkeleton />}
      />
    );
  }

  return (
    <FlatList
      data={products} numColumns={2}
      contentContainerStyle={styles.list}
      columnWrapperStyle={styles.row}
      keyExtractor={(item) => item.id}
      renderItem={({ item }) => <ProductCard product={item} onPress={() => onProductPress(item)} />}
      ListEmptyComponent={<EmptyState icon="🔍" title="No Products Found" message="Try adjusting your filters" />}
      onEndReached={onEndReached} onEndReachedThreshold={0.3}
      onRefresh={onRefresh} refreshing={refreshing}
      ListHeaderComponent={ListHeaderComponent}
    />
  );
};

const styles = StyleSheet.create({
  list: { paddingHorizontal: 12, paddingTop: 8 },
  row: { justifyContent: 'space-between' },
});

export default ProductGrid;
