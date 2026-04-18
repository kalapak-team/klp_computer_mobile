import React from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet } from 'react-native';
import { useTheme } from '../../hooks/useTheme';
import { Product } from '../../types/product';

interface ProductCardProps {
  product: Product;
  onPress: () => void;
  onAddToCart?: () => void;
  compact?: boolean;
}

const ProductCard: React.FC<ProductCardProps> = ({ product, onPress, onAddToCart, compact = false }) => {
  const { theme } = useTheme();
  const hasDiscount = product.sale_price && product.sale_price < product.price;
  const discountPercent = hasDiscount ? Math.round(((product.price - product.sale_price!) / product.price) * 100) : 0;
  const thumbnail = product.images?.[0]?.image_url;

  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.8}
      style={[styles.container, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }, compact && styles.compact]}>
      <View style={styles.imageContainer}>
        {thumbnail ? <Image source={{ uri: thumbnail }} style={styles.image} resizeMode="cover" /> :
          <View style={[styles.image, { backgroundColor: theme.colors.surfaceVariant, alignItems: 'center', justifyContent: 'center' }]}>
            <Text style={{ fontSize: 24 }}>📱</Text>
          </View>}
        {hasDiscount && (
          <View style={[styles.badge, { backgroundColor: theme.colors.error }]}>
            <Text style={styles.badgeText}>-{discountPercent}%</Text>
          </View>
        )}
      </View>
      <View style={styles.info}>
        <Text style={[styles.name, { color: theme.colors.text }]} numberOfLines={2}>{product.name}</Text>
        <View style={styles.priceRow}>
          <Text style={[styles.price, { color: theme.colors.primary }]}>${(product.sale_price || product.price).toFixed(2)}</Text>
          {hasDiscount && <Text style={[styles.oldPrice, { color: theme.colors.textMuted }]}>${product.price.toFixed(2)}</Text>}
        </View>
        {product.average_rating > 0 && (
          <View style={styles.ratingRow}>
            <Text style={{ color: theme.colors.rating, fontSize: 12 }}>★ {product.average_rating.toFixed(1)}</Text>
            <Text style={[styles.reviewCount, { color: theme.colors.textMuted }]}>({product.review_count})</Text>
          </View>
        )}
        {!compact && product.stock <= 0 && (
          <Text style={[styles.outOfStock, { color: theme.colors.error }]}>Out of Stock</Text>
        )}
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, borderRadius: 12, borderWidth: 1, marginHorizontal: 4, marginBottom: 10, overflow: 'hidden' },
  compact: { maxWidth: 160 },
  imageContainer: { position: 'relative' },
  image: { width: '100%', height: 140, borderTopLeftRadius: 12, borderTopRightRadius: 12 },
  badge: { position: 'absolute', top: 8, left: 8, borderRadius: 6, paddingHorizontal: 6, paddingVertical: 2 },
  badgeText: { color: '#FFF', fontSize: 10, fontFamily: 'Inter_700Bold' },
  info: { padding: 10 },
  name: { fontSize: 13, fontFamily: 'Inter_500Medium', marginBottom: 4, height: 36 },
  priceRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 4 },
  price: { fontSize: 15, fontFamily: 'Inter_700Bold' },
  oldPrice: { fontSize: 12, fontFamily: 'Inter_400Regular', textDecorationLine: 'line-through', marginLeft: 6 },
  ratingRow: { flexDirection: 'row', alignItems: 'center' },
  reviewCount: { fontSize: 11, marginLeft: 3 },
  outOfStock: { fontSize: 11, fontFamily: 'Inter_500Medium', marginTop: 4 },
});

export default ProductCard;
