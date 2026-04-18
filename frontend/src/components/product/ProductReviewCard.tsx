import React from 'react';
import { View, Text, Image, StyleSheet } from 'react-native';
import { useTheme } from '../../hooks/useTheme';
import { Review } from '../../types/review';

interface ProductReviewCardProps {
  review: Review;
}

const ProductReviewCard: React.FC<ProductReviewCardProps> = ({ review }) => {
  const { theme } = useTheme();
  const stars = '★'.repeat(review.rating) + '☆'.repeat(5 - review.rating);

  return (
    <View style={[styles.container, { borderColor: theme.colors.border }]}>
      <View style={styles.header}>
        <View style={styles.user}>
          {review.user_avatar ? (
            <Image source={{ uri: review.user_avatar }} style={styles.avatar} />
          ) : (
            <View style={[styles.avatar, { backgroundColor: theme.colors.primary, alignItems: 'center', justifyContent: 'center' }]}>
              <Text style={{ color: '#FFF', fontFamily: 'Inter_700Bold', fontSize: 14 }}>{review.user_name.charAt(0).toUpperCase()}</Text>
            </View>
          )}
          <View style={{ marginLeft: 10 }}>
            <Text style={[styles.userName, { color: theme.colors.text }]}>{review.user_name}</Text>
            <Text style={{ color: theme.colors.rating, fontSize: 12 }}>{stars}</Text>
          </View>
        </View>
        <Text style={[styles.date, { color: theme.colors.textMuted }]}>{new Date(review.created_at).toLocaleDateString()}</Text>
      </View>
      {review.comment && <Text style={[styles.comment, { color: theme.colors.text }]}>{review.comment}</Text>}
      {review.images && review.images.length > 0 && (
        <View style={styles.images}>
          {review.images.map((img, i) => <Image key={i} source={{ uri: img }} style={styles.reviewImage} />)}
        </View>
      )}
      {review.is_verified_purchase && (
        <Text style={[styles.verified, { color: theme.colors.success }]}>✓ Verified Purchase</Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { padding: 14, borderBottomWidth: 1 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 10 },
  user: { flexDirection: 'row', alignItems: 'center' },
  avatar: { width: 36, height: 36, borderRadius: 18 },
  userName: { fontSize: 14, fontFamily: 'Inter_500Medium' },
  date: { fontSize: 11, fontFamily: 'Inter_400Regular' },
  comment: { fontSize: 13, fontFamily: 'Inter_400Regular', lineHeight: 20, marginBottom: 8 },
  images: { flexDirection: 'row', marginBottom: 8 },
  reviewImage: { width: 60, height: 60, borderRadius: 8, marginRight: 8 },
  verified: { fontSize: 11, fontFamily: 'Inter_500Medium' },
});

export default ProductReviewCard;
