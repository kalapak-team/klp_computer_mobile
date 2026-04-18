import { Platform, ViewStyle } from 'react-native';

type ShadowStyle = ViewStyle;

const createShadow = (
  offsetY: number,
  radius: number,
  opacity: number,
  elevation: number,
): ShadowStyle => ({
  ...Platform.select({
    ios: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: offsetY },
      shadowOpacity: opacity,
      shadowRadius: radius,
    },
    android: {
      elevation,
    },
  }),
});

export const Shadows = {
  sm: createShadow(1, 2, 0.1, 2),
  md: createShadow(2, 4, 0.15, 4),
  lg: createShadow(4, 8, 0.2, 8),
};
