import React, { useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Dimensions,
  TouchableOpacity,
  StatusBar,
  ViewToken,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useTranslation } from 'react-i18next';
import { AuthStackParamList } from '../../navigation/types';
import { useTheme } from '../../hooks/useTheme';
import { setItem } from '../../utils/storage';
import { AppTheme } from '../../theme/lightTheme';

type Props = NativeStackScreenProps<AuthStackParamList, 'Onboarding'>;

const { width } = Dimensions.get('window');
const ONBOARDING_KEY = '@klp_onboarding_done';

interface Slide {
  id: string;
  icon: string;
  title: string;
  titleKey: string;
  description: string;
  descriptionKey: string;
  color: string;
}

const slides: Slide[] = [
  {
    id: '1',
    icon: '🛍️',
    title: 'Browse Products',
    titleKey: 'onboarding.slide1.title',
    description: 'Shop phones, computers & accessories from top brands',
    descriptionKey: 'onboarding.slide1.description',
    color: '#1A73E8',
  },
  {
    id: '2',
    icon: '💳',
    title: 'Easy Checkout',
    titleKey: 'onboarding.slide2.title',
    description: 'Multiple payment methods for your convenience',
    descriptionKey: 'onboarding.slide2.description',
    color: '#FF6B35',
  },
  {
    id: '3',
    icon: '🚚',
    title: 'Fast Delivery',
    titleKey: 'onboarding.slide3.title',
    description: 'Track your orders in real-time from warehouse to doorstep',
    descriptionKey: 'onboarding.slide3.description',
    color: '#28A745',
  },
];

const OnboardingScreen: React.FC<Props> = ({ navigation }) => {
  const { t } = useTranslation();
  const theme = useTheme() as { theme: AppTheme };
  const { colors, typography, spacing, borderRadius } = theme.theme;

  const [currentIndex, setCurrentIndex] = useState(0);
  const flatListRef = useRef<FlatList>(null);

  const onViewableItemsChanged = useRef(
    ({ viewableItems }: { viewableItems: ViewToken[] }) => {
      if (viewableItems.length > 0 && viewableItems[0].index !== null) {
        setCurrentIndex(viewableItems[0].index);
      }
    },
  ).current;

  const viewabilityConfig = useRef({ viewAreaCoveragePercentThreshold: 50 }).current;

  const handleSkip = async () => {
    await setItem(ONBOARDING_KEY, 'true');
    navigation.replace('Login');
  };

  const handleNext = () => {
    if (currentIndex < slides.length - 1) {
      flatListRef.current?.scrollToIndex({ index: currentIndex + 1 });
    }
  };

  const handleGetStarted = async () => {
    await setItem(ONBOARDING_KEY, 'true');
    navigation.replace('Login');
  };

  const isLastSlide = currentIndex === slides.length - 1;

  const renderSlide = ({ item }: { item: Slide }) => (
    <View style={[styles.slide, { width }]}>
      <View style={[styles.iconContainer, { backgroundColor: item.color + '15' }]}>
        <Text style={styles.icon}>{item.icon}</Text>
      </View>
      <Text style={styles.title}>
        {t(item.titleKey, { defaultValue: item.title })}
      </Text>
      <Text style={styles.description}>
        {t(item.descriptionKey, { defaultValue: item.description })}
      </Text>
    </View>
  );

  const styles = makeStyles(colors, typography, spacing, borderRadius);

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={colors.background} />

      <View style={styles.header}>
        {!isLastSlide && (
          <TouchableOpacity onPress={handleSkip} style={styles.skipButton}>
            <Text style={styles.skipText}>{t('common.skip', { defaultValue: 'Skip' })}</Text>
          </TouchableOpacity>
        )}
      </View>

      <FlatList
        ref={flatListRef}
        data={slides}
        renderItem={renderSlide}
        keyExtractor={(item) => item.id}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        bounces={false}
        onViewableItemsChanged={onViewableItemsChanged}
        viewabilityConfig={viewabilityConfig}
      />

      <View style={styles.footer}>
        <View style={styles.dotContainer}>
          {slides.map((_, index) => (
            <View
              key={index}
              style={[
                styles.dot,
                index === currentIndex ? styles.dotActive : styles.dotInactive,
              ]}
            />
          ))}
        </View>

        {isLastSlide ? (
          <TouchableOpacity
            style={[styles.button, styles.getStartedButton]}
            onPress={handleGetStarted}
            activeOpacity={0.8}
          >
            <Text style={styles.buttonText}>
              {t('onboarding.getStarted', { defaultValue: 'Get Started' })}
            </Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity
            style={styles.button}
            onPress={handleNext}
            activeOpacity={0.8}
          >
            <Text style={styles.buttonText}>
              {t('common.next', { defaultValue: 'Next' })}
            </Text>
          </TouchableOpacity>
        )}
      </View>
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
    container: {
      flex: 1,
      backgroundColor: colors.background,
    },
    header: {
      flexDirection: 'row',
      justifyContent: 'flex-end',
      paddingHorizontal: spacing.screenPadding,
      paddingTop: spacing.xl,
    },
    skipButton: {
      padding: spacing.sm,
    },
    skipText: {
      fontFamily: typography.fontFamily.medium,
      fontSize: typography.fontSize.base,
      color: colors.textSecondary,
    },
    slide: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      paddingHorizontal: spacing['3xl'],
    },
    iconContainer: {
      width: 160,
      height: 160,
      borderRadius: borderRadius['2xl'],
      justifyContent: 'center',
      alignItems: 'center',
      marginBottom: spacing['3xl'],
    },
    icon: {
      fontSize: 72,
    },
    title: {
      fontFamily: typography.fontFamily.bold,
      fontSize: typography.fontSize['2xl'],
      color: colors.text,
      textAlign: 'center',
      marginBottom: spacing.md,
    },
    description: {
      fontFamily: typography.fontFamily.regular,
      fontSize: typography.fontSize.md,
      color: colors.textSecondary,
      textAlign: 'center',
      lineHeight: typography.lineHeight.md,
    },
    footer: {
      paddingHorizontal: spacing.screenPadding,
      paddingBottom: spacing['3xl'],
      alignItems: 'center',
    },
    dotContainer: {
      flexDirection: 'row',
      marginBottom: spacing.xl,
    },
    dot: {
      width: 8,
      height: 8,
      borderRadius: 4,
      marginHorizontal: 4,
    },
    dotActive: {
      backgroundColor: colors.primary,
      width: 24,
    },
    dotInactive: {
      backgroundColor: colors.border,
    },
    button: {
      backgroundColor: colors.primary,
      paddingVertical: spacing.base,
      paddingHorizontal: spacing['4xl'],
      borderRadius: borderRadius.lg,
      width: '100%',
      alignItems: 'center',
    },
    getStartedButton: {
      backgroundColor: colors.primary,
    },
    buttonText: {
      fontFamily: typography.fontFamily.semiBold,
      fontSize: typography.fontSize.md,
      color: '#FFFFFF',
    },
  });

export default OnboardingScreen;
