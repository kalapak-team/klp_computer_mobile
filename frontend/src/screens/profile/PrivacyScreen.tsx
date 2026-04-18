import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useTranslation } from 'react-i18next';
import { ProfileStackParamList } from '../../navigation/types';
import { useTheme } from '../../hooks/useTheme';
import { AppTheme } from '../../theme/lightTheme';

type Props = NativeStackScreenProps<ProfileStackParamList, 'Privacy'>;

const PrivacyScreen: React.FC<Props> = () => {
  const { t } = useTranslation();
  const theme = useTheme() as { theme: AppTheme };
  const { colors, typography, spacing, borderRadius } = theme.theme;

  const sections = [
    {
      title: 'Information We Collect',
      content:
        'We collect information you provide directly, such as your name, email address, phone number, shipping address, and payment information when you create an account, place an order, or contact us. We also automatically collect certain information about your device and usage of our app.',
    },
    {
      title: 'How We Use Your Information',
      content:
        'We use the information we collect to process and fulfill your orders, communicate with you about products, services, and promotions, improve our app and customer experience, detect and prevent fraud, and comply with legal obligations.',
    },
    {
      title: 'Information Sharing',
      content:
        'We do not sell your personal information to third parties. We may share your information with service providers who assist us in operating our business (payment processors, shipping carriers), when required by law, or to protect our rights and safety.',
    },
    {
      title: 'Data Security',
      content:
        'We implement appropriate technical and organizational measures to protect your personal information against unauthorized access, alteration, disclosure, or destruction. However, no method of transmission over the internet is 100% secure.',
    },
    {
      title: 'Your Rights',
      content:
        'You have the right to access, update, or delete your personal information at any time through your account settings or by contacting us. You may also opt out of marketing communications.',
    },
    {
      title: 'Cookies and Tracking',
      content:
        'Our app may use cookies and similar tracking technologies to enhance your experience and collect usage data. You can manage your cookie preferences through your device settings.',
    },
    {
      title: 'Children\'s Privacy',
      content:
        'Our services are not directed to children under 13. We do not knowingly collect personal information from children under 13. If you believe we have collected such information, please contact us immediately.',
    },
    {
      title: 'Changes to This Policy',
      content:
        'We may update this privacy policy from time to time. We will notify you of any changes by posting the new policy in the app and updating the "Last updated" date.',
    },
    {
      title: 'Contact Us',
      content:
        'If you have any questions or concerns about this privacy policy, please contact us at privacy@klpcomputer.com or call us at +855 12 345 678.',
    },
  ];

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <Text style={[styles.lastUpdated, { color: colors.textMuted, ...typography.caption }]}>
          {t('privacy.lastUpdated', { defaultValue: 'Last updated: January 2025' })}
        </Text>

        {sections.map((section, index) => (
          <View key={index} style={styles.section}>
            <Text style={[styles.sectionTitle, { color: colors.text, ...typography.subtitle }]}>
              {section.title}
            </Text>
            <Text style={[styles.sectionContent, { color: colors.textSecondary, ...typography.body }]}>
              {section.content}
            </Text>
          </View>
        ))}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  scrollContent: { padding: 16, paddingBottom: 32 },
  lastUpdated: { marginBottom: 16, fontStyle: 'italic' },
  section: { marginBottom: 20 },
  sectionTitle: { fontWeight: '700', marginBottom: 8 },
  sectionContent: { lineHeight: 22 },
});

export default PrivacyScreen;
