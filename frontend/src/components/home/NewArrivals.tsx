import React from 'react';
import { View, Text, FlatList, StyleSheet, TouchableOpacity } from 'react-native';
import { useTheme } from '../../hooks/useTheme';
import { Product } from '../../types/product';
import ProductCard from '../product/ProductCard';

interface NewArrivalsProps {
  products: Product[];
  onProductPress: (product: Product) => void;
  onSeeAll?: () => void;
}

const NewArrivals: React.FC<NewArrivalsProps> = ({ products, onProductPress, onSeeAll }) => {
  const { theme } = useTheme();
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: theme.colors.text }]}>New Arrivals</Text>
        {onSeeAll && <TouchableOpacity onPress={onSeeAll}><Text style={{ color: theme.colors.primary, fontFamily: 'Inter_500Medium', fontSize: 14 }}>See All</Text></TouchableOpacity>}
      </View>
      <FlatList
        data={products} horizontal showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.list}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={{ width: 160, marginRight: 12 }}>
            <ProductCard product={item} onPress={() => onProductPress(item)} compact />
          </View>
        )}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { marginBottom: 20 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginHorizontal: 16, marginBottom: 12 },
  title: { fontSize: 18, fontFamily: 'Inter_600SemiBold' },
  list: { paddingHorizontal: 16 },
});

export default NewArrivals;
