import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Animated,
  StatusBar,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useTranslation } from 'react-i18next';
import { AuthStackParamList } from '../../navigation/types';
import { useTheme } from '../../hooks/useTheme';
import { getToken, getItem } from '../../utils/storage';
import { AppTheme } from '../../theme/lightTheme';

type Props = NativeStackScreenProps<AuthStackParamList, 'Splash'>;

const ONBOARDING_KEY = '@klp_onboarding_done';
const MIN_DISPLAY_MS = 2000;

const SplashScreen: React.FC<Props> = ({ navigation }) => {
  const { t } = useTranslation();
  const theme = useTheme() as { theme: AppTheme };
  const { colors, typography } = theme.theme;

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.6)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 1000,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 4,
        tension: 40,
        useNativeDriver: true,
      }),
    ]).start();

    const startTime = Date.now();

    const checkNavigation = async () => {
      try {
        const token = await getToken();
        const onboardingDone = await getItem(ONBOARDING_KEY);

        const elapsed = Date.now() - startTime;
        const remaining = Math.max(0, MIN_DISPLAY_MS - elapsed);

        setTimeout(() => {
          if (token) {
            navigation.replace('Login'); // Will be redirected by AppNavigator if token valid
          } else if (!onboardingDone) {
            navigation.replace('Onboarding');
          } else {
            navigation.replace('Login');
          }
        }, remaining);
      } catch {
        setTimeout(() => {
          navigation.replace('Login');
        }, MIN_DISPLAY_MS);
      }
    };

    checkNavigation();
  }, [fadeAnim, scaleAnim, navigation]);

  const styles = makeStyles(colors, typography);

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={colors.primary} />
      <Animated.View
        style={[
          styles.logoContainer,
          {
            opacity: fadeAnim,
            transform: [{ scale: scaleAnim }],
          },
        ]}
      >
        <View style={styles.logoBox}>
          <Text style={styles.logoText}>KLP</Text>
        </View>
        <Text style={styles.appName}>{t('app.name', { defaultValue: 'KLP Computer' })}</Text>
        <Text style={styles.tagline}>{t('app.tagline', { defaultValue: 'Your Tech Partner' })}</Text>
      </Animated.View>
    </View>
  );
};

const makeStyles = (colors: AppTheme['colors'], typography: AppTheme['typography']) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.primary,
      justifyContent: 'center',
      alignItems: 'center',
    },
    logoContainer: {
      alignItems: 'center',
    },
    logoBox: {
      width: 100,
      height: 100,
      borderRadius: 24,
      backgroundColor: colors.surface,
      justifyContent: 'center',
      alignItems: 'center',
      marginBottom: 20,
    },
    logoText: {
      fontFamily: typography.fontFamily.bold,
      fontSize: typography.fontSize['3xl'],
      color: colors.primary,
    },
    appName: {
      fontFamily: typography.fontFamily.bold,
      fontSize: typography.fontSize['2xl'],
      color: colors.surface,
      marginBottom: 4,
    },
    tagline: {
      fontFamily: typography.fontFamily.regular,
      fontSize: typography.fontSize.base,
      color: 'rgba(255,255,255,0.8)',
    },
  });

export default SplashScreen;
