import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Image,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useTranslation } from 'react-i18next';
import { ShopStackParamList } from '../../navigation/types';
import { useTheme } from '../../hooks/useTheme';
import { reviewService } from '../../api/services/reviewService';
import { CreateReviewPayload } from '../../types/review';
import { AppTheme } from '../../theme/lightTheme';
import * as ImagePicker from 'expo-image-picker';

type Props = NativeStackScreenProps<ShopStackParamList, 'WriteReview'>;

const MAX_IMAGES = 3;

const WriteReviewScreen: React.FC<Props> = ({ route, navigation }) => {
  const { productId, orderId } = route.params;
  const { t } = useTranslation();
  const theme = useTheme() as { theme: AppTheme };
  const { colors, typography, spacing, borderRadius } = theme.theme;

  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [images, setImages] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleStarPress = (star: number) => {
    setRating(star);
  };

  const getRatingLabel = (r: number): string => {
    switch (r) {
      case 1: return t('review.terrible', { defaultValue: 'Terrible' });
      case 2: return t('review.bad', { defaultValue: 'Bad' });
      case 3: return t('review.okay', { defaultValue: 'Okay' });
      case 4: return t('review.good', { defaultValue: 'Good' });
      case 5: return t('review.excellent', { defaultValue: 'Excellent' });
      default: return t('review.tapToRate', { defaultValue: 'Tap to rate' });
    }
  };

  const handleAddImage = async () => {
    if (images.length >= MAX_IMAGES) {
      Alert.alert(
        t('review.maxImages', { defaultValue: 'Maximum Images' }),
        t('review.maxImagesMessage', { defaultValue: `You can upload up to ${MAX_IMAGES} images` }),
      );
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.8,
      allowsMultipleSelection: true,
      selectionLimit: MAX_IMAGES - images.length,
    });

    if (!result.canceled && result.assets) {
      const newUris = result.assets
        .filter((asset) => asset.uri)
        .map((asset) => asset.uri);
      setImages((prev) => [...prev, ...newUris].slice(0, MAX_IMAGES));
    }
  };

  const handleRemoveImage = (index: number) => {
    setImages((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async () => {
    if (rating === 0) {
      Alert.alert(
        t('review.ratingRequired', { defaultValue: 'Rating Required' }),
        t('review.pleaseRate', { defaultValue: 'Please select a star rating' }),
      );
      return;
    }

    setIsSubmitting(true);
    try {
      const payload: CreateReviewPayload = {
        product_id: productId,
        rating,
        comment: comment.trim() || undefined,
        images: images.length > 0 ? images : undefined,
      };
      if (orderId) payload.order_id = orderId;

      await reviewService.createReview(payload);
      Alert.alert(
        t('review.success', { defaultValue: 'Review Submitted' }),
        t('review.thankYou', { defaultValue: 'Thank you for your review!' }),
        [{ text: t('common.ok', { defaultValue: 'OK' }), onPress: () => navigation.goBack() }],
      );
    } catch (err: any) {
      const message = err?.response?.data?.message || t('review.submitFailed', { defaultValue: 'Failed to submit review' });
      Alert.alert(t('common.error', { defaultValue: 'Error' }), message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const isValid = rating > 0;
  const styles = makeStyles(colors, typography, spacing, borderRadius);

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Star Rating */}
        <View style={styles.ratingSection}>
          <Text style={styles.sectionTitle}>{t('review.yourRating', { defaultValue: 'Your Rating' })}</Text>
          <View style={styles.starsContainer}>
            {[1, 2, 3, 4, 5].map((star) => (
              <TouchableOpacity
                key={star}
                onPress={() => handleStarPress(star)}
                activeOpacity={0.7}
                style={styles.starButton}
              >
                <Text style={styles.starIcon}>
                  {star <= rating ? '⭐' : '☆'}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
          <Text style={[styles.ratingLabel, rating > 0 && styles.ratingLabelActive]}>
            {getRatingLabel(rating)}
          </Text>
        </View>

        {/* Comment */}
        <View style={styles.commentSection}>
          <Text style={styles.sectionTitle}>{t('review.yourReview', { defaultValue: 'Your Review' })}</Text>
          <TextInput
            style={[styles.commentInput, { textAlignVertical: 'top' } as any]}
            placeholder={t('review.commentPlaceholder', { defaultValue: 'Share your experience with this product...' })}
            placeholderTextColor={colors.textMuted}
            multiline
            numberOfLines={6}
            value={comment}
            onChangeText={setComment}
            maxLength={1000}
          />
          <Text style={styles.charCount}>{comment.length}/1000</Text>
        </View>

        {/* Image Upload */}
        <View style={styles.imageSection}>
          <Text style={styles.sectionTitle}>
            {t('review.addPhotos', { defaultValue: 'Add Photos' })}
            <Text style={styles.optional}> ({t('common.optional', { defaultValue: 'optional' })})</Text>
          </Text>
          <View style={styles.imageGrid}>
            {images.map((uri, index) => (
              <View key={index} style={styles.imagePreview}>
                <Image source={{ uri }} style={styles.previewImage} resizeMode="cover" />
                <TouchableOpacity
                  style={styles.removeImageButton}
                  onPress={() => handleRemoveImage(index)}
                >
                  <Text style={styles.removeImageIcon}>✕</Text>
                </TouchableOpacity>
              </View>
            ))}
            {images.length < MAX_IMAGES && (
              <TouchableOpacity style={styles.addImageButton} onPress={handleAddImage}>
                <Text style={styles.addImageIcon}>📷</Text>
                <Text style={styles.addImageText}>
                  {t('review.addPhoto', { defaultValue: 'Add' })}
                </Text>
              </TouchableOpacity>
            )}
          </View>
          <Text style={styles.imageHint}>
            {t('review.maxPhotos', { defaultValue: `Up to ${MAX_IMAGES} photos` })}
          </Text>
        </View>
      </ScrollView>

      {/* Submit Button */}
      <View style={styles.bottomBar}>
        <TouchableOpacity
          style={[styles.submitButton, !isValid && styles.submitDisabled]}
          onPress={handleSubmit}
          disabled={!isValid || isSubmitting}
          activeOpacity={0.8}
        >
          {isSubmitting ? (
            <ActivityIndicator color="#FFFFFF" size="small" />
          ) : (
            <Text style={styles.submitText}>
              {t('review.submit', { defaultValue: 'Submit Review' })}
            </Text>
          )}
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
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
    content: { padding: spacing.screenPadding, paddingBottom: 100 },
    ratingSection: { alignItems: 'center', paddingVertical: spacing['2xl'], marginBottom: spacing.xl },
    sectionTitle: { fontFamily: typography.fontFamily.semiBold, fontSize: typography.fontSize.md, color: colors.text, marginBottom: spacing.base, alignSelf: 'flex-start' },
    starsContainer: { flexDirection: 'row', gap: spacing.md, marginBottom: spacing.md },
    starButton: { padding: spacing.sm },
    starIcon: { fontSize: 40 },
    ratingLabel: { fontFamily: typography.fontFamily.medium, fontSize: typography.fontSize.base, color: colors.textMuted },
    ratingLabelActive: { color: colors.rating },
    commentSection: { marginBottom: spacing.xl },
    commentInput: {
      backgroundColor: colors.surface, borderRadius: borderRadius.lg,
      borderWidth: 1, borderColor: colors.border,
      padding: spacing.base,
      fontFamily: typography.fontFamily.regular, fontSize: typography.fontSize.base, color: colors.text,
      minHeight: 140,
    },
    charCount: { fontFamily: typography.fontFamily.regular, fontSize: typography.fontSize.xs, color: colors.textMuted, textAlign: 'right', marginTop: spacing.xs },
    imageSection: { marginBottom: spacing.xl },
    optional: { fontFamily: typography.fontFamily.regular, fontSize: typography.fontSize.sm, color: colors.textMuted },
    imageGrid: { flexDirection: 'row', gap: spacing.md, flexWrap: 'wrap' },
    imagePreview: { width: 90, height: 90, borderRadius: borderRadius.lg, overflow: 'hidden', position: 'relative' },
    previewImage: { width: '100%', height: '100%' },
    removeImageButton: {
      position: 'absolute', top: 4, right: 4,
      width: 22, height: 22, borderRadius: 11,
      backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'center', alignItems: 'center',
    },
    removeImageIcon: { color: '#FFFFFF', fontSize: 12, fontWeight: 'bold' },
    addImageButton: {
      width: 90, height: 90, borderRadius: borderRadius.lg,
      borderWidth: 1.5, borderColor: colors.border, borderStyle: 'dashed',
      justifyContent: 'center', alignItems: 'center',
    },
    addImageIcon: { fontSize: 24, marginBottom: 4 },
    addImageText: { fontFamily: typography.fontFamily.medium, fontSize: typography.fontSize.xs, color: colors.textSecondary },
    imageHint: { fontFamily: typography.fontFamily.regular, fontSize: typography.fontSize.xs, color: colors.textMuted, marginTop: spacing.sm },
    bottomBar: {
      position: 'absolute', bottom: 0, left: 0, right: 0,
      backgroundColor: colors.surface, padding: spacing.screenPadding,
      borderTopWidth: 1, borderTopColor: colors.border,
    },
    submitButton: {
      backgroundColor: colors.primary, borderRadius: borderRadius.lg,
      paddingVertical: spacing.base, alignItems: 'center', justifyContent: 'center',
      height: 52,
    },
    submitDisabled: { opacity: 0.5 },
    submitText: { fontFamily: typography.fontFamily.semiBold, fontSize: typography.fontSize.md, color: '#FFFFFF' },
  });

export default WriteReviewScreen;
