import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Image,
  ActivityIndicator,
  Modal,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useTranslation } from 'react-i18next';
import { ShopStackParamList } from '../../navigation/types';
import { useTheme } from '../../hooks/useTheme';
import { Review } from '../../types/review';
import { reviewService } from '../../api/services/reviewService';
import { timeAgo } from '../../utils/formatPrice';
import { AppTheme } from '../../theme/lightTheme';

type Props = NativeStackScreenProps<ShopStackParamList, 'Reviews'>;

type SortType = 'newest' | 'highest' | 'lowest';

const ReviewsScreen: React.FC<Props> = ({ route, navigation }) => {
  const { productId } = route.params;
  const { t } = useTranslation();
  const theme = useTheme() as { theme: AppTheme };
  const { colors, typography, spacing, borderRadius } = theme.theme;

  const [reviews, setReviews] = useState<Review[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [sortBy, setSortBy] = useState<SortType>('newest');
  const [showSortModal, setShowSortModal] = useState(false);
  const [stats, setStats] = useState({ average: 0, total: 0, breakdown: [0, 0, 0, 0, 0] });

  const fetchReviews = useCallback(async (pageNum: number = 1, append: boolean = false) => {
    if (!append) setIsLoading(true);
    else setIsLoadingMore(true);

    try {
      const response = await reviewService.getProductReviews(productId, {
        page: pageNum,
        sort: sortBy,
      });
      const data = response.data;
      const newReviews = data.data;

      if (append) {
        setReviews((prev) => [...prev, ...newReviews]);
      } else {
        setReviews(newReviews);
      }

      setHasMore(data.meta ? pageNum < data.meta.last_page : false);

      if (!append && data.stats) {
        setStats({
          average: data.stats.average_rating || 0,
          total: data.stats.total_reviews || newReviews.length,
          breakdown: data.stats.breakdown || [0, 0, 0, 0, 0],
        });
      }
    } catch {
      if (!append) setReviews([]);
    } finally {
      setIsLoading(false);
      setIsLoadingMore(false);
    }
  }, [productId, sortBy]);

  useEffect(() => {
    setPage(1);
    fetchReviews(1, false);
  }, [fetchReviews]);

  const handleLoadMore = () => {
    if (!isLoadingMore && hasMore) {
      const nextPage = page + 1;
      setPage(nextPage);
      fetchReviews(nextPage, true);
    }
  };

  const sortOptions: { key: SortType; label: string }[] = [
    { key: 'newest', label: t('sort.newest', { defaultValue: 'Newest First' }) },
    { key: 'highest', label: t('sort.highest', { defaultValue: 'Highest Rated' }) },
    { key: 'lowest', label: t('sort.lowest', { defaultValue: 'Lowest Rated' }) },
  ];

  const styles = makeStyles(colors, typography, spacing, borderRadius);

  const renderStars = (rating: number, size: number = 14) => (
    <View style={{ flexDirection: 'row' }}>
      {[1, 2, 3, 4, 5].map((star) => (
        <Text key={star} style={{ fontSize: size }}>
          {star <= rating ? '⭐' : '☆'}
        </Text>
      ))}
    </View>
  );

  const renderReview = ({ item }: { item: Review }) => (
    <View style={styles.reviewCard}>
      <View style={styles.reviewHeader}>
        <View style={styles.userInfo}>
          {item.user_avatar ? (
            <Image source={{ uri: item.user_avatar }} style={styles.avatar} />
          ) : (
            <View style={styles.avatarPlaceholder}>
              <Text style={styles.avatarInitial}>{item.user_name.charAt(0).toUpperCase()}</Text>
            </View>
          )}
          <View>
            <Text style={styles.userName}>{item.user_name}</Text>
            <Text style={styles.reviewDate}>{timeAgo(item.created_at)}</Text>
          </View>
        </View>
        {item.is_verified_purchase && (
          <View style={styles.verifiedBadge}>
            <Text style={styles.verifiedText}>✓ {t('review.verified', { defaultValue: 'Verified' })}</Text>
          </View>
        )}
      </View>

      <View style={styles.reviewRating}>
        {renderStars(item.rating)}
      </View>

      {item.comment && <Text style={styles.reviewComment}>{item.comment}</Text>}

      {item.images && item.images.length > 0 && (
        <FlatList
          data={item.images}
          horizontal
          showsHorizontalScrollIndicator={false}
          keyExtractor={(_, i) => `img-${i}`}
          contentContainerStyle={styles.reviewImages}
          renderItem={({ item: img }) => (
            <Image source={{ uri: img }} style={styles.reviewImage} resizeMode="cover" />
          )}
        />
      )}
    </View>
  );

  return (
    <View style={styles.container}>
      {/* Rating Summary */}
      <View style={styles.summaryContainer}>
        <View style={styles.summaryLeft}>
          <Text style={styles.averageBig}>{stats.average.toFixed(1)}</Text>
          {renderStars(Math.round(stats.average), 16)}
          <Text style={styles.totalReviews}>{stats.total} {t('review.reviews', { defaultValue: 'reviews' })}</Text>
        </View>
        <View style={styles.summaryRight}>
          {[5, 4, 3, 2, 1].map((star, idx) => {
            const count = stats.breakdown[5 - star] || 0;
            const percentage = stats.total > 0 ? (count / stats.total) * 100 : 0;
            return (
              <View key={star} style={styles.barRow}>
                <Text style={styles.barLabel}>{star}</Text>
                <Text style={{ fontSize: 10 }}>⭐</Text>
                <View style={styles.barTrack}>
                  <View style={[styles.barFill, { width: `${percentage}%` }]} />
                </View>
              </View>
            );
          })}
        </View>
      </View>

      {/* Sort Bar */}
      <View style={styles.sortBar}>
        <Text style={styles.reviewsCount}>
          {reviews.length} {t('review.reviews', { defaultValue: 'reviews' })}
        </Text>
        <TouchableOpacity style={styles.sortButton} onPress={() => setShowSortModal(true)}>
          <Text style={styles.sortButtonText}>↕️ {sortOptions.find(o => o.key === sortBy)?.label}</Text>
        </TouchableOpacity>
      </View>

      {/* Reviews List */}
      {isLoading ? (
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      ) : (
        <FlatList
          data={reviews}
          renderItem={renderReview}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          onEndReached={handleLoadMore}
          onEndReachedThreshold={0.3}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyIcon}>📝</Text>
              <Text style={styles.emptyTitle}>{t('review.noReviews', { defaultValue: 'No Reviews Yet' })}</Text>
              <Text style={styles.emptyDesc}>{t('review.beFirst', { defaultValue: 'Be the first to review this product' })}</Text>
            </View>
          }
          ListFooterComponent={
            isLoadingMore ? (
              <View style={styles.loadingMore}>
                <ActivityIndicator size="small" color={colors.primary} />
              </View>
            ) : null
          }
        />
      )}

      {/* Write Review FAB */}
      <TouchableOpacity
        style={styles.fab}
        onPress={() => navigation.navigate('WriteReview', { productId })}
        activeOpacity={0.8}
      >
        <Text style={styles.fabIcon}>✏️</Text>
        <Text style={styles.fabText}>{t('review.write', { defaultValue: 'Write Review' })}</Text>
      </TouchableOpacity>

      {/* Sort Modal */}
      <Modal visible={showSortModal} transparent animationType="slide" onRequestClose={() => setShowSortModal(false)}>
        <TouchableOpacity style={styles.modalOverlay} activeOpacity={1} onPress={() => setShowSortModal(false)}>
          <View style={styles.bottomSheet}>
            <View style={styles.sheetHandle} />
            <Text style={styles.sheetTitle}>{t('common.sortBy', { defaultValue: 'Sort By' })}</Text>
            {sortOptions.map((opt) => (
              <TouchableOpacity
                key={opt.key}
                style={styles.sheetOption}
                onPress={() => { setSortBy(opt.key); setShowSortModal(false); }}
              >
                <Text style={[styles.sheetOptionText, sortBy === opt.key && styles.sheetOptionActive]}>
                  {opt.label}
                </Text>
                {sortBy === opt.key && <Text style={styles.checkMark}>✓</Text>}
              </TouchableOpacity>
            ))}
          </View>
        </TouchableOpacity>
      </Modal>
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
    summaryContainer: {
      flexDirection: 'row', backgroundColor: colors.surface,
      padding: spacing.screenPadding, borderBottomWidth: 1, borderBottomColor: colors.border,
    },
    summaryLeft: { alignItems: 'center', marginRight: spacing.xl, minWidth: 80 },
    averageBig: { fontFamily: typography.fontFamily.bold, fontSize: typography.fontSize['4xl'], color: colors.text },
    totalReviews: { fontFamily: typography.fontFamily.regular, fontSize: typography.fontSize.xs, color: colors.textSecondary, marginTop: 4 },
    summaryRight: { flex: 1, justifyContent: 'center', gap: 4 },
    barRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
    barLabel: { fontFamily: typography.fontFamily.medium, fontSize: typography.fontSize.xs, color: colors.text, width: 12, textAlign: 'right' },
    barTrack: { flex: 1, height: 6, borderRadius: 3, backgroundColor: colors.surfaceVariant },
    barFill: { height: 6, borderRadius: 3, backgroundColor: colors.rating },
    sortBar: {
      flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
      paddingHorizontal: spacing.screenPadding, paddingVertical: spacing.md,
      backgroundColor: colors.surface, borderBottomWidth: 1, borderBottomColor: colors.border,
    },
    reviewsCount: { fontFamily: typography.fontFamily.medium, fontSize: typography.fontSize.sm, color: colors.text },
    sortButton: { flexDirection: 'row', alignItems: 'center' },
    sortButtonText: { fontFamily: typography.fontFamily.medium, fontSize: typography.fontSize.sm, color: colors.primary },
    list: { paddingHorizontal: spacing.screenPadding, paddingTop: spacing.base, paddingBottom: 100 },
    reviewCard: {
      backgroundColor: colors.surface, borderRadius: borderRadius.lg,
      padding: spacing.base, marginBottom: spacing.md,
    },
    reviewHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing.sm },
    userInfo: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
    avatar: { width: 36, height: 36, borderRadius: 18 },
    avatarPlaceholder: {
      width: 36, height: 36, borderRadius: 18,
      backgroundColor: colors.primary + '20', justifyContent: 'center', alignItems: 'center',
    },
    avatarInitial: { fontFamily: typography.fontFamily.bold, fontSize: typography.fontSize.base, color: colors.primary },
    userName: { fontFamily: typography.fontFamily.semiBold, fontSize: typography.fontSize.sm, color: colors.text },
    reviewDate: { fontFamily: typography.fontFamily.regular, fontSize: typography.fontSize.xs, color: colors.textMuted },
    verifiedBadge: { backgroundColor: colors.success + '15', borderRadius: borderRadius.sm, paddingHorizontal: spacing.sm, paddingVertical: 2 },
    verifiedText: { fontFamily: typography.fontFamily.medium, fontSize: typography.fontSize.xs, color: colors.success },
    reviewRating: { marginBottom: spacing.sm },
    reviewComment: { fontFamily: typography.fontFamily.regular, fontSize: typography.fontSize.base, color: colors.text, lineHeight: 22 },
    reviewImages: { marginTop: spacing.md, gap: spacing.sm },
    reviewImage: { width: 80, height: 80, borderRadius: borderRadius.md },
    emptyContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingTop: 80 },
    emptyIcon: { fontSize: 56, marginBottom: spacing.base },
    emptyTitle: { fontFamily: typography.fontFamily.semiBold, fontSize: typography.fontSize.lg, color: colors.text, marginBottom: spacing.sm },
    emptyDesc: { fontFamily: typography.fontFamily.regular, fontSize: typography.fontSize.base, color: colors.textSecondary },
    loadingMore: { paddingVertical: spacing.xl },
    fab: {
      position: 'absolute', bottom: 24, right: 20,
      flexDirection: 'row', alignItems: 'center', gap: spacing.sm,
      backgroundColor: colors.primary, borderRadius: borderRadius.full,
      paddingHorizontal: spacing.xl, paddingVertical: spacing.md,
      elevation: 4,
      shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.25, shadowRadius: 4,
    },
    fabIcon: { fontSize: 16 },
    fabText: { fontFamily: typography.fontFamily.semiBold, fontSize: typography.fontSize.sm, color: '#FFFFFF' },
    modalOverlay: { flex: 1, backgroundColor: colors.overlay, justifyContent: 'flex-end' },
    bottomSheet: {
      backgroundColor: colors.surface,
      borderTopLeftRadius: borderRadius['2xl'], borderTopRightRadius: borderRadius['2xl'],
      paddingBottom: spacing['3xl'], paddingHorizontal: spacing.screenPadding,
    },
    sheetHandle: { width: 40, height: 4, borderRadius: 2, backgroundColor: colors.border, alignSelf: 'center', marginTop: spacing.md, marginBottom: spacing.xl },
    sheetTitle: { fontFamily: typography.fontFamily.semiBold, fontSize: typography.fontSize.lg, color: colors.text, marginBottom: spacing.base },
    sheetOption: {
      flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
      paddingVertical: spacing.md, borderBottomWidth: 1, borderBottomColor: colors.border,
    },
    sheetOptionText: { fontFamily: typography.fontFamily.regular, fontSize: typography.fontSize.base, color: colors.text },
    sheetOptionActive: { fontFamily: typography.fontFamily.semiBold, color: colors.primary },
    checkMark: { fontSize: 16, color: colors.primary, fontWeight: 'bold' },
  });

export default ReviewsScreen;
