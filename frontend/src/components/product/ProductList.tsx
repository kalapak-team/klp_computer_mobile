import React from 'react';
import { View, Text, Image, TouchableOpacity, FlatList, StyleSheet } from 'react-native';
import { useTheme } from '../../hooks/useTheme';
import { Product } from '../../types/product';
import EmptyState from '../common/EmptyState';

interface ProductListProps {
  products: Product[];
  onProductPress: (product: Product) => void;
  onEndReached?: () => void;
  onRefresh?: () => void;
  refreshing?: boolean;
}

const ProductListItem: React.FC<{ product: Product; onPress: () => void }> = ({ product, onPress }) => {
  const { theme } = useTheme();
  const thumbnail = product.images?.[0]?.image_url;
  const hasDiscount = product.sale_price && product.sale_price < product.price;

  return (
    <TouchableOpacity onPress={onPress} style={[styles.item, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }]}>
      {thumbnail ? <Image source={{ uri: thumbnail }} style={styles.image} /> :
        <View style={[styles.image, { backgroundColor: theme.colors.surfaceVariant, alignItems: 'center', justifyContent: 'center' }]}><Text>📱</Text></View>}
      <View style={styles.info}>
        <Text style={[styles.name, { color: theme.colors.text }]} numberOfLines={2}>{product.name}</Text>
        {product.brand_name && <Text style={[styles.brand, { color: theme.colors.textSecondary }]}>{product.brand_name}</Text>}
        <View style={styles.priceRow}>
          <Text style={[styles.price, { color: theme.colors.primary }]}>${(product.sale_price || product.price).toFixed(2)}</Text>
          {hasDiscount && <Text style={[styles.oldPrice, { color: theme.colors.textMuted }]}>${product.price.toFixed(2)}</Text>}
        </View>
        {product.average_rating > 0 && (
          <Text style={{ color: theme.colors.rating, fontSize: 12 }}>★ {product.average_rating.toFixed(1)} ({product.review_count})</Text>
        )}
      </View>
    </TouchableOpacity>
  );
};

const ProductList: React.FC<ProductListProps> = ({ products, onProductPress, onEndReached, onRefresh, refreshing }) => {
  const { theme } = useTheme();
  return (
    <FlatList data={products} contentContainerStyle={styles.list}
      keyExtractor={(item) => item.id}
      renderItem={({ item }) => <ProductListItem product={item} onPress={() => onProductPress(item)} />}
      ListEmptyComponent={<EmptyState icon="🔍" title="No Products Found" />}
      onEndReached={onEndReached} onEndReachedThreshold={0.3}
      onRefresh={onRefresh} refreshing={refreshing}
      ItemSeparatorComponent={() => <View style={{ height: 1, backgroundColor: theme.colors.border, marginHorizontal: 16 }} />}
    />
  );
};

const styles = StyleSheet.create({
  list: { paddingVertical: 8 },
  item: { flexDirection: 'row', padding: 12, borderBottomWidth: 1 },
  image: { width: 90, height: 90, borderRadius: 8 },
  info: { flex: 1, marginLeft: 12, justifyContent: 'center' },
  name: { fontSize: 14, fontFamily: 'Inter_500Medium', marginBottom: 4 },
  brand: { fontSize: 12, fontFamily: 'Inter_400Regular', marginBottom: 4 },
  priceRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 4 },
  price: { fontSize: 16, fontFamily: 'Inter_700Bold' },
  oldPrice: { fontSize: 12, textDecorationLine: 'line-through', marginLeft: 6 },
});

export default ProductList;
