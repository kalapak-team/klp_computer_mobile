import React, { useState } from 'react';
import { View, Text, Modal, TouchableOpacity, ScrollView, StyleSheet } from 'react-native';
import { useTheme } from '../../hooks/useTheme';
import AppButton from '../common/AppButton';
import AppChip from '../common/AppChip';

interface FilterOption {
  id: string;
  name: string;
}

interface FilterBottomSheetProps {
  visible: boolean;
  onClose: () => void;
  categories: FilterOption[];
  brands: FilterOption[];
  onApply: (filters: { categoryId?: string; brandId?: string; minPrice?: number; maxPrice?: number; sortBy?: string }) => void;
  initialFilters?: any;
}

const SORT_OPTIONS = [
  { key: 'newest', label: 'Newest' },
  { key: 'price_asc', label: 'Price: Low to High' },
  { key: 'price_desc', label: 'Price: High to Low' },
  { key: 'popular', label: 'Most Popular' },
  { key: 'rating', label: 'Highest Rated' },
];

const FilterBottomSheet: React.FC<FilterBottomSheetProps> = ({ visible, onClose, categories, brands, onApply, initialFilters }) => {
  const { theme } = useTheme();
  const [selectedCategory, setSelectedCategory] = useState<string | undefined>(initialFilters?.categoryId);
  const [selectedBrand, setSelectedBrand] = useState<string | undefined>(initialFilters?.brandId);
  const [sortBy, setSortBy] = useState<string>(initialFilters?.sortBy || 'newest');

  const handleApply = () => {
    onApply({ categoryId: selectedCategory, brandId: selectedBrand, sortBy });
    onClose();
  };

  const handleReset = () => {
    setSelectedCategory(undefined);
    setSelectedBrand(undefined);
    setSortBy('newest');
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={[styles.sheet, { backgroundColor: theme.colors.surface }]}>
          <View style={styles.header}>
            <Text style={[styles.title, { color: theme.colors.text }]}>Filters</Text>
            <TouchableOpacity onPress={handleReset}><Text style={{ color: theme.colors.primary, fontFamily: 'Inter_500Medium' }}>Reset</Text></TouchableOpacity>
          </View>
          <ScrollView showsVerticalScrollIndicator={false}>
            <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>Sort By</Text>
            <View style={styles.chips}>
              {SORT_OPTIONS.map((opt) => (
                <AppChip key={opt.key} label={opt.label} selected={sortBy === opt.key} onPress={() => setSortBy(opt.key)} />
              ))}
            </View>
            {categories.length > 0 && (
              <>
                <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>Category</Text>
                <View style={styles.chips}>
                  {categories.map((cat) => (
                    <AppChip key={cat.id} label={cat.name} selected={selectedCategory === cat.id} onPress={() => setSelectedCategory(selectedCategory === cat.id ? undefined : cat.id)} />
                  ))}
                </View>
              </>
            )}
            {brands.length > 0 && (
              <>
                <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>Brand</Text>
                <View style={styles.chips}>
                  {brands.map((brand) => (
                    <AppChip key={brand.id} label={brand.name} selected={selectedBrand === brand.id} onPress={() => setSelectedBrand(selectedBrand === brand.id ? undefined : brand.id)} />
                  ))}
                </View>
              </>
            )}
          </ScrollView>
          <View style={styles.footer}>
            <AppButton title="Apply Filters" onPress={handleApply} fullWidth />
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.5)' },
  sheet: { borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 20, maxHeight: '80%' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  title: { fontSize: 20, fontFamily: 'Inter_600SemiBold' },
  sectionTitle: { fontSize: 15, fontFamily: 'Inter_600SemiBold', marginTop: 16, marginBottom: 10 },
  chips: { flexDirection: 'row', flexWrap: 'wrap' },
  footer: { paddingTop: 16 },
});

export default FilterBottomSheet;
