import React, { useEffect, useCallback, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Image,
  Dimensions,
  RefreshControl,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useTranslation } from 'react-i18next';
import { ProfileStackParamList } from '../../navigation/types';
import { useTheme } from '../../hooks/useTheme';
import { useWishlist } from '../../hooks/useWishlist';
import { useCart } from '../../hooks/useCart';
import { Product } from '../../types/product';
import { formatPrice, formatDiscount } from '../../utils/formatPrice';
import { AppTheme } from '../../theme/lightTheme';

type Props = NativeStackScreenProps<ProfileStackParamList, 'Wishlist'>;

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const CARD_WIDTH = (SCREEN_WIDTH - 48) / 2;

const WishlistScreen: React.FC<Props> = ({ navigation }) => {
  const { t } = useTranslation();
  const theme = useTheme() as { theme: AppTheme };
  const { colors, typography, spacing, borderRadius } = theme.theme;
  const { items, removeFromWishlist, loadWishlist } = useWishlist();
  const { addToCart } = useCart();
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadWishlist();
  }, [loadWishlist]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadWishlist();
    setRefreshing(false);
  }, [loadWishlist]);

  const handleAddToCart = async (product: Product) => {
    try {
      await addToCart({ product_id: product.id, quantity: 1 });
    } catch { /* handled by context */ }
  };

  const renderProduct = ({ item }: { item: Product }) => {
    const imageUrl = item.images?.[0]?.image_url;
    const hasDiscount = item.sale_price != null && item.sale_price < item.price;

    return (
      <TouchableOpacity
        style={[styles.card, { backgroundColor: colors.surface, borderRadius: borderRadius.lg, borderColor: colors.border }]}
        onPress={() => (navigation as any).navigate('ProductDetail', { slug: item.slug })}
        activeOpacity={0.7}
      >
        <View style={styles.imageContainer}>
          <Image source={{ uri: imageUrl }} style={[styles.cardImage, { borderTopLeftRadius: borderRadius.lg, borderTopRightRadius: borderRadius.lg }]} />
          <TouchableOpacity
            style={[styles.heartBtn, { backgroundColor: colors.error + '20' }]}
            onPress={() => removeFromWishlist(item.id)}
          >
            <Text style={styles.heartIcon}>❤️</Text>
          </TouchableOpacity>
          {hasDiscount && (
            <View style={[styles.discountBadge, { backgroundColor: colors.error, borderRadius: borderRadius.sm }]}>
              <Text style={[styles.discountText, { color: '#FFF', ...typography.caption }]}>
                {formatDiscount(item.price, item.sale_price!)}
              </Text>
            </View>
          )}
        </View>
        <View style={styles.cardContent}>
          <Text style={[styles.productName, { color: colors.text, ...typography.body }]} numberOfLines={2}>
            {item.name}
          </Text>
          <View style={styles.priceRow}>
            <Text style={[styles.price, { color: colors.primary, ...typography.subtitle }]}>
              {formatPrice(hasDiscount ? item.sale_price! : item.price)}
            </Text>
            {hasDiscount && (
              <Text style={[styles.originalPrice, { color: colors.textMuted, ...typography.caption }]}>
                {formatPrice(item.price)}
              </Text>
            )}
          </View>
          <TouchableOpacity
            style={[styles.addToCartBtn, { backgroundColor: colors.primary, borderRadius: borderRadius.md }]}
            onPress={() => handleAddToCart(item)}
          >
            <Text style={[styles.addToCartText, { color: '#FFF', ...typography.caption }]}>
              {t('product.addToCart', { defaultValue: 'Add to Cart' })}
            </Text>
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
    );
  };

  const renderEmpty = () => (
    <View style={styles.emptyContainer}>
      <Text style={styles.emptyIcon}>💝</Text>
      <Text style={[styles.emptyTitle, { color: colors.text, ...typography.subtitle }]}>
        {t('wishlist.empty', { defaultValue: 'Your wishlist is empty' })}
      </Text>
      <Text style={[styles.emptySubtitle, { color: colors.textSecondary, ...typography.body }]}>
        {t('wishlist.emptyDesc', { defaultValue: 'Save your favorite items here' })}
      </Text>
    </View>
  );

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <FlatList
        data={items}
        keyExtractor={(item) => item.id}
        renderItem={renderProduct}
        numColumns={2}
        columnWrapperStyle={styles.row}
        contentContainerStyle={[styles.listContent, items.length === 0 && styles.emptyList]}
        ListEmptyComponent={renderEmpty}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  listContent: { padding: 16 },
  emptyList: { flexGrow: 1 },
  row: { justifyContent: 'space-between' },
  card: { width: CARD_WIDTH, marginBottom: 16, borderWidth: 1, overflow: 'hidden' },
  imageContainer: { position: 'relative' },
  cardImage: { width: '100%', height: CARD_WIDTH, resizeMode: 'cover' },
  heartBtn: { position: 'absolute', top: 8, right: 8, width: 32, height: 32, borderRadius: 16, justifyContent: 'center', alignItems: 'center' },
  heartIcon: { fontSize: 14 },
  discountBadge: { position: 'absolute', top: 8, left: 8, paddingHorizontal: 6, paddingVertical: 2 },
  discountText: { fontWeight: '700' },
  cardContent: { padding: 10 },
  productName: { marginBottom: 6, minHeight: 36 },
  priceRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  price: { fontWeight: '700', marginRight: 6 },
  originalPrice: { textDecorationLine: 'line-through' },
  addToCartBtn: { paddingVertical: 8, alignItems: 'center' },
  addToCartText: { fontWeight: '600' },
  emptyContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 32 },
  emptyIcon: { fontSize: 48, marginBottom: 12 },
  emptyTitle: { marginBottom: 8, textAlign: 'center' },
  emptySubtitle: { textAlign: 'center' },
});

export default WishlistScreen;
