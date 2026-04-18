import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Linking,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useTranslation } from 'react-i18next';
import { ProfileStackParamList } from '../../navigation/types';
import { useTheme } from '../../hooks/useTheme';
import { AppTheme } from '../../theme/lightTheme';

type Props = NativeStackScreenProps<ProfileStackParamList, 'About'>;

const APP_VERSION = '1.0.0';

const AboutScreen: React.FC<Props> = () => {
  const { t } = useTranslation();
  const theme = useTheme() as { theme: AppTheme };
  const { colors, typography, spacing, borderRadius } = theme.theme;

  const links = [
    { label: t('about.website', { defaultValue: 'Website' }), url: 'https://klpcomputer.com', icon: '🌐' },
    { label: t('about.terms', { defaultValue: 'Terms of Service' }), url: 'https://klpcomputer.com/terms', icon: '📄' },
    { label: t('about.privacy', { defaultValue: 'Privacy Policy' }), url: 'https://klpcomputer.com/privacy', icon: '🛡️' },
  ];

  const socialLinks = [
    { label: 'Facebook', url: 'https://facebook.com/klpcomputer', icon: '📘' },
    { label: 'Telegram', url: 'https://t.me/klpcomputer', icon: '✈️' },
    { label: 'Instagram', url: 'https://instagram.com/klpcomputer', icon: '📸' },
  ];

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Logo & App Info */}
        <View style={styles.header}>
          <View style={[styles.logoContainer, { backgroundColor: colors.primary, borderRadius: borderRadius.xl }]}>
            <Text style={styles.logoText}>KLP</Text>
          </View>
          <Text style={[styles.appName, { color: colors.text, ...typography.h2 }]}>KLP Computer</Text>
          <Text style={[styles.version, { color: colors.textSecondary, ...typography.body }]}>
            {t('about.version', { defaultValue: 'Version' })} {APP_VERSION}
          </Text>
        </View>

        {/* Description */}
        <View style={[styles.section, { backgroundColor: colors.surface, borderRadius: borderRadius.lg, borderColor: colors.border }]}>
          <Text style={[styles.description, { color: colors.textSecondary, ...typography.body }]}>
            {t('about.description', {
              defaultValue: 'KLP Computer is your trusted destination for quality computers, accessories, and tech gadgets in Cambodia. We provide the best products at competitive prices with excellent customer service.',
            })}
          </Text>
        </View>

        {/* Developer Info */}
        <View style={[styles.section, { backgroundColor: colors.surface, borderRadius: borderRadius.lg, borderColor: colors.border }]}>
          <Text style={[styles.sectionTitle, { color: colors.text, ...typography.subtitle }]}>
            {t('about.developer', { defaultValue: 'Developer' })}
          </Text>
          <Text style={[styles.devName, { color: colors.text, ...typography.body }]}>KLP Tech Team</Text>
          <Text style={[styles.devEmail, { color: colors.textSecondary, ...typography.caption }]}>dev@klpcomputer.com</Text>
        </View>

        {/* Links */}
        <View style={[styles.section, { backgroundColor: colors.surface, borderRadius: borderRadius.lg, borderColor: colors.border }]}>
          {links.map((link, index) => (
            <TouchableOpacity
              key={index}
              style={[styles.linkItem, index < links.length - 1 && { borderBottomWidth: 1, borderColor: colors.border }]}
              onPress={() => Linking.openURL(link.url)}
            >
              <Text style={styles.linkIcon}>{link.icon}</Text>
              <Text style={[styles.linkLabel, { color: colors.primary, ...typography.body }]}>{link.label}</Text>
              <Text style={[styles.chevron, { color: colors.textMuted }]}>›</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Social Media */}
        <View style={[styles.section, { backgroundColor: colors.surface, borderRadius: borderRadius.lg, borderColor: colors.border }]}>
          <Text style={[styles.sectionTitle, { color: colors.text, ...typography.subtitle }]}>
            {t('about.followUs', { defaultValue: 'Follow Us' })}
          </Text>
          <View style={styles.socialRow}>
            {socialLinks.map((social, index) => (
              <TouchableOpacity
                key={index}
                style={[styles.socialBtn, { backgroundColor: colors.surfaceVariant, borderRadius: borderRadius.lg }]}
                onPress={() => Linking.openURL(social.url)}
              >
                <Text style={styles.socialIcon}>{social.icon}</Text>
                <Text style={[styles.socialLabel, { color: colors.text, ...typography.caption }]}>{social.label}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <Text style={[styles.copyright, { color: colors.textMuted, ...typography.caption }]}>
          © 2025 KLP Computer. All rights reserved.
        </Text>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  scrollContent: { padding: 16 },
  header: { alignItems: 'center', paddingVertical: 32 },
  logoContainer: { width: 80, height: 80, justifyContent: 'center', alignItems: 'center', marginBottom: 12 },
  logoText: { fontSize: 28, color: '#FFF', fontWeight: '800' },
  appName: { fontWeight: '700', marginBottom: 4 },
  version: {},
  section: { padding: 16, marginBottom: 12, borderWidth: 1 },
  sectionTitle: { fontWeight: '700', marginBottom: 8 },
  description: { lineHeight: 22 },
  devName: { fontWeight: '600', marginBottom: 2 },
  devEmail: {},
  linkItem: { flexDirection: 'row', alignItems: 'center', paddingVertical: 14 },
  linkIcon: { fontSize: 18, marginRight: 12 },
  linkLabel: { flex: 1 },
  chevron: { fontSize: 20 },
  socialRow: { flexDirection: 'row', gap: 10 },
  socialBtn: { flex: 1, alignItems: 'center', paddingVertical: 12 },
  socialIcon: { fontSize: 24, marginBottom: 4 },
  socialLabel: {},
  copyright: { textAlign: 'center', marginVertical: 24 },
});

export default AboutScreen;
