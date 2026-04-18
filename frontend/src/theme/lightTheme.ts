import { Colors } from './colors';
import { Typography } from './typography';
import { Spacing, BorderRadius } from './spacing';
import { Shadows } from './shadows';

export const lightTheme = {
  colors: Colors.light,
  typography: Typography,
  spacing: Spacing,
  borderRadius: BorderRadius,
  shadows: Shadows,
  isDark: false,
};

export type AppTheme = typeof lightTheme;
