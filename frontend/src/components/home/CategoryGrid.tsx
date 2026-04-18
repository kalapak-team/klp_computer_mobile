import React from 'react';
import { View, Text, TouchableOpacity, FlatList, Image, StyleSheet } from 'react-native';
import { useTheme } from '../../hooks/useTheme';

interface Category {
  id: number;
  name: string;
  slug: string;
  icon?: string;
  image?: string;
}

interface CategoryGridProps {
  categories: Category[];
  onCategoryPress: (category: Category) => void;
}

const CategoryGrid: React.FC<CategoryGridProps> = ({ categories, onCategoryPress }) => {
  const { theme } = useTheme();
  return (
    <View style={styles.container}>
      <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>Categories</Text>
      <FlatList
        data={categories} horizontal showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.list}
        keyExtractor={(item) => String(item.id)}
        renderItem={({ item }) => (
          <TouchableOpacity onPress={() => onCategoryPress(item)} style={[styles.item, { backgroundColor: theme.colors.surfaceVariant }]}>
            {item.image ? (
              <Image source={{ uri: item.image }} style={styles.icon} />
            ) : (
              <Text style={styles.emoji}>{item.icon || '📦'}</Text>
            )}
            <Text style={[styles.name, { color: theme.colors.text }]} numberOfLines={1}>{item.name}</Text>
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
  item: { alignItems: 'center', marginHorizontal: 4, padding: 12, borderRadius: 12, width: 80 },
  icon: { width: 40, height: 40, borderRadius: 8, marginBottom: 6 },
  emoji: { fontSize: 28, marginBottom: 6 },
  name: { fontSize: 11, fontFamily: 'Inter_500Medium', textAlign: 'center' },
});

export default CategoryGrid;
