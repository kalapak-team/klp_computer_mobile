import React from 'react';
import { View, Text, TouchableOpacity, FlatList, Image, StyleSheet } from 'react-native';
import { useTheme } from '../../hooks/useTheme';

interface Brand {
  id: number;
  name: string;
  slug: string;
  logo?: string;
}

interface BrandRowProps {
  brands: Brand[];
  onBrandPress: (brand: Brand) => void;
}

const BrandRow: React.FC<BrandRowProps> = ({ brands, onBrandPress }) => {
  const { theme } = useTheme();
  return (
    <View style={styles.container}>
      <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>Popular Brands</Text>
      <FlatList
        data={brands} horizontal showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.list}
        keyExtractor={(item) => String(item.id)}
        renderItem={({ item }) => (
          <TouchableOpacity onPress={() => onBrandPress(item)} style={[styles.item, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }]}>
            {item.logo ? (
              <Image source={{ uri: item.logo }} style={styles.logo} resizeMode="contain" />
            ) : (
              <Text style={[styles.name, { color: theme.colors.text }]}>{item.name}</Text>
            )}
          </TouchableOpacity>
        )}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { marginBottom: 20 },
  sectionTitle: { fontSize: 18, fontFamily: 'Inter_600SemiBold', marginHorizontal: 16, marginBottom: 12 },
  list: { paddingHorizontal: 12 },
  item: { marginHorizontal: 4, padding: 12, borderRadius: 12, borderWidth: 1, width: 90, height: 60, alignItems: 'center', justifyContent: 'center' },
  logo: { width: 60, height: 30 },
  name: { fontSize: 11, fontFamily: 'Inter_500Medium', textAlign: 'center' },
});

export default BrandRow;
