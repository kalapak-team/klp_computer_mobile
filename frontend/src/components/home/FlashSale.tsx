import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, StyleSheet } from 'react-native';
import { useTheme } from '../../hooks/useTheme';
import { Product } from '../../types/product';
import ProductCard from '../product/ProductCard';

interface FlashSaleProps {
  products: Product[];
  endsAt: string;
  onProductPress: (product: Product) => void;
}

const FlashSale: React.FC<FlashSaleProps> = ({ products, endsAt, onProductPress }) => {
  const { theme } = useTheme();
  const [timeLeft, setTimeLeft] = useState({ hours: 0, minutes: 0, seconds: 0 });

  useEffect(() => {
    const timer = setInterval(() => {
      const diff = new Date(endsAt).getTime() - Date.now();
      if (diff <= 0) { clearInterval(timer); return; }
      setTimeLeft({
        hours: Math.floor(diff / 3600000),
        minutes: Math.floor((diff % 3600000) / 60000),
        seconds: Math.floor((diff % 60000) / 1000),
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [endsAt]);

  const pad = (n: number) => String(n).padStart(2, '0');

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: theme.colors.text }]}>⚡ Flash Sale</Text>
        <View style={styles.timer}>
          {[pad(timeLeft.hours), pad(timeLeft.minutes), pad(timeLeft.seconds)].map((v, i) => (
            <React.Fragment key={i}>
              <View style={[styles.timerBox, { backgroundColor: theme.colors.error }]}>
                <Text style={styles.timerText}>{v}</Text>
              </View>
              {i < 2 && <Text style={[styles.colon, { color: theme.colors.error }]}>:</Text>}
            </React.Fragment>
          ))}
        </View>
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
  timer: { flexDirection: 'row', alignItems: 'center' },
  timerBox: { borderRadius: 6, paddingHorizontal: 6, paddingVertical: 3 },
  timerText: { color: '#FFF', fontSize: 13, fontFamily: 'Inter_700Bold' },
  colon: { fontSize: 14, fontFamily: 'Inter_700Bold', marginHorizontal: 3 },
  list: { paddingHorizontal: 16 },
});

export default FlashSale;
