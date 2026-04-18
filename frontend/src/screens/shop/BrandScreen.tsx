import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Image,
  ActivityIndicator,
  Dimensions,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useTranslation } from 'react-i18next';
import { ShopStackParamList } from '../../navigation/types';
import { useTheme } from '../../hooks/useTheme';
import { Product, ProductFilter } from '../../types/product';
import { Brand } from '../../types/brand';
import { productService } from '../../api/services/productService';
import { brandService } from '../../api/services/brandService';
import { formatPrice, formatDiscount } from '../../utils/formatPrice';
import { AppTheme } from '../../theme/lightTheme';

type Props = NativeStackScreenProps<ShopStackParamList, 'Brand'>;

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const CARD_WIDTH = (SCREEN_WIDTH - 48) / 2;

const BrandScreen: React.FC<Props> = ({ route, navigation }) => {
  const { id, name } = route.params;
  const { t } = useTranslation();
  const theme = useTheme() as { theme: AppTheme };
  const { colors, typography, spacing, borderRadius } = theme.theme;

  const [brand, setBrand] = useState<Brand | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchData = useCallback(async () => {
    setIsLoading(true);
    try {
      const [productsRes] = await Promise.all([
        productService.getProducts({ brand_id: String(id) } as ProductFilter),
        brandService.getBrands().then((res) => {
          const found = res.data.data.find((b: Brand) => b.id === String(id));
          if (found) setBrand(found);
        }).catch(() => {}),
      ]);
      setProducts(productsRes.data.data);
    } catch {
      setProducts([]);
    } finally {
      setIsLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  React.useLayoutEffect(() => {
    navigation.setOptions({ title: name });
  }, [navigation, name]);

  const styles = makeStyles(colors, typography, spacing, borderRadius);

  const renderProduct = ({ item }: { item: Product }) => (
    <TouchableOpacity
      style={styles.productCard}
      onPress={() => navigation.navigate('ProductDetail', { slug: item.slug })}
      activeOpacity={0.8}
    >
      <View style={styles.imageContainer}>
        {item.images?.[0] ? (
          <Image source={{ uri: item.images[0].image_url }} style={styles.image} resizeMode="cover" />
        ) : (
          <View style={styles.imagePlaceholder}><Text style={{ fontSize: 28 }}>📱</Text></View>
        )}
        {item.sale_price && (
          <View style={styles.discountBadge}>
            <Text style={styles.discountText}>{formatDiscount(item.price, item.sale_price)}</Text>
          </View>
        )}
      </View>
      <View style={styles.info}>
        <Text style={styles.productName} numberOfLines={2}>{item.name}</Text>
        <Text style={styles.price}>{formatPrice(item.sale_price || item.price)}</Text>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      {/* Brand Header */}
      {brand && (
        <View style={styles.brandHeader}>
          {brand.logo ? (
            <Image source={{ uri: brand.logo }} style={styles.brandLogo} resizeMode="contain" />
          ) : (
            <View style={styles.brandLogoPlaceholder}>
              <Text style={styles.brandInitial}>{brand.name.charAt(0)}</Text>
            </View>
          )}
          <View style={styles.brandInfo}>
            <Text style={styles.brandName}>{brand.name}</Text>
            {brand.description && (
              <Text style={styles.brandDescription} numberOfLines={2}>{brand.description}</Text>
            )}
          </View>
        </View>
      )}

      {isLoading ? (
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      ) : products.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyIcon}>📦</Text>
          <Text style={styles.emptyTitle}>{t('product.noProducts', { defaultValue: 'No Products Found' })}</Text>
        </View>
      ) : (
        <FlatList
          data={products}
          renderItem={renderProduct}
          keyExtractor={(item) => item.id}
          numColumns={2}
          contentContainerStyle={styles.productList}
          columnWrapperStyle={styles.columnWrapper}
          showsVerticalScrollIndicator={false}
        />
      )}
    </View>
  );
};

const makeStyles = (
  colors: AppTheme['colors'],
  typography: AppTheme['typography'],
  spacing: AppTheme['spacing'],
  borderRadius: AppTheme['borderRadius'],
) =>
  StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },
    centerContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    brandHeader: {
      flexDirection: 'row',
      padding: spacing.screenPadding,
      backgroundColor: colors.surface,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
      alignItems: 'center',
    },
    brandLogo: { width: 56, height: 56, borderRadius: borderRadius.lg, marginRight: spacing.md },
    brandLogoPlaceholder: {
      width: 56, height: 56, borderRadius: borderRadius.lg,
      backgroundColor: colors.surfaceVariant, justifyContent: 'center', alignItems: 'center',
      marginRight: spacing.md,
    },
    brandInitial: { fontFamily: typography.fontFamily.bold, fontSize: typography.fontSize['2xl'], color: colors.primary },
    brandInfo: { flex: 1 },
    brandName: { fontFamily: typography.fontFamily.semiBold, fontSize: typography.fontSize.lg, color: colors.text },
    brandDescription: { fontFamily: typography.fontFamily.regular, fontSize: typography.fontSize.sm, color: colors.textSecondary, marginTop: 2 },
    productList: { padding: spacing.screenPadding },
    columnWrapper: { justifyContent: 'space-between', marginBottom: spacing.base },
    productCard: { width: CARD_WIDTH, backgroundColor: colors.surface, borderRadius: borderRadius.lg, overflow: 'hidden' },
    imageContainer: { width: '100%', height: 150, position: 'relative' },
    image: { width: '100%', height: '100%' },
    imagePlaceholder: { width: '100%', height: '100%', backgroundColor: colors.surfaceVariant, justifyContent: 'center', alignItems: 'center' },
    discountBadge: { position: 'absolute', top: spacing.sm, left: spacing.sm, backgroundColor: colors.error, borderRadius: borderRadius.sm, paddingHorizontal: 6, paddingVertical: 2 },
    discountText: { fontFamily: typography.fontFamily.bold, fontSize: typography.fontSize.xs, color: '#FFFFFF' },
    info: { padding: spacing.cardPadding },
    productName: { fontFamily: typography.fontFamily.medium, fontSize: typography.fontSize.sm, color: colors.text, marginBottom: spacing.xs, height: 34 },
    price: { fontFamily: typography.fontFamily.bold, fontSize: typography.fontSize.base, color: colors.primary },
    emptyContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    emptyIcon: { fontSize: 56, marginBottom: spacing.base },
    emptyTitle: { fontFamily: typography.fontFamily.semiBold, fontSize: typography.fontSize.lg, color: colors.text },
  });

export default BrandScreen;
