import React from 'react';
import { View, StyleSheet } from 'react-native';
import SkeletonLoader from '../common/SkeletonLoader';

const ProductCardSkeleton: React.FC = () => {
  return (
    <View style={styles.container}>
      <SkeletonLoader width="100%" height={140} borderRadius={12} />
      <View style={styles.info}>
        <SkeletonLoader width="80%" height={14} style={{ marginBottom: 8 }} />
        <SkeletonLoader width="50%" height={14} style={{ marginBottom: 6 }} />
        <SkeletonLoader width="30%" height={12} />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, marginHorizontal: 4, marginBottom: 10, borderRadius: 12, overflow: 'hidden' },
  info: { padding: 10 },
});

export default ProductCardSkeleton;
