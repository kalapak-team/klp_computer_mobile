import React, { useState, useEffect } from 'react';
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
import { Brand } from '../../types/brand';
import { brandService } from '../../api/services/brandService';
import { AppTheme } from '../../theme/lightTheme';

type Props = NativeStackScreenProps<ShopStackParamList, 'BrandList'>;

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const CARD_WIDTH = (SCREEN_WIDTH - 48) / 2;

const BrandListScreen: React.FC<Props> = ({ navigation }) => {
  const { t } = useTranslation();
  const theme = useTheme() as { theme: AppTheme };
  const { colors, typography, spacing, borderRadius } = theme.theme;
  const [brands, setBrands] = useState<Brand[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadBrands();
  }, []);

  const loadBrands = async () => {
    try {
      setLoading(true);
      const response = await brandService.getBrands();
      setBrands(response.data.data || []);
    } catch (error) {
      console.error('Failed to load brands:', error);
    } finally {
      setLoading(false);
    }
  };

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background,
    },
    loadingContainer: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
    },
    listContent: {
      padding: spacing.md,
    },
    brandCard: {
      width: CARD_WIDTH,
      backgroundColor: colors.surface,
      borderRadius: borderRadius.md,
      padding: spacing.md,
      marginBottom: spacing.md,
      alignItems: 'center',
    },
    brandImage: {
      width: 80,
      height: 80,
      borderRadius: borderRadius.full,
      marginBottom: spacing.sm,
      backgroundColor: colors.background,
    },
    brandName: {
      fontSize: typography.sizes.md,
      fontWeight: '600',
      color: colors.text,
      textAlign: 'center',
    },
    productCount: {
      fontSize: typography.sizes.sm,
      color: colors.textSecondary,
      marginTop: 2,
    },
    emptyText: {
      textAlign: 'center',
      marginTop: spacing.xl,
      fontSize: typography.sizes.md,
      color: colors.textSecondary,
    },
  });

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {brands.length === 0 ? (
        <Text style={styles.emptyText}>{t('No brands found')}</Text>
      ) : (
        <FlatList
          data={brands}
          numColumns={2}
          columnWrapperStyle={{ justifyContent: 'space-between' }}
          contentContainerStyle={styles.listContent}
          keyExtractor={(item) => item.id.toString()}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={styles.brandCard}
              onPress={() =>
                navigation.navigate('Brand', {
                  id: Number(item.id),
                  name: item.name,
                })
              }
            >
              {item.image ? (
                <Image source={{ uri: item.image }} style={styles.brandImage} />
              ) : (
                <View style={styles.brandImage} />
              )}
              <Text style={styles.brandName}>{item.name}</Text>
            </TouchableOpacity>
          )}
        />
      )}
    </View>
  );
};

export default BrandListScreen;
