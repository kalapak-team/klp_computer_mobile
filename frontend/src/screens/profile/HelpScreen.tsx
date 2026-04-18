import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
  Alert,
  Linking,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useTranslation } from 'react-i18next';
import { ProfileStackParamList } from '../../navigation/types';
import { useTheme } from '../../hooks/useTheme';
import { AppTheme } from '../../theme/lightTheme';

type Props = NativeStackScreenProps<ProfileStackParamList, 'Help'>;

interface FAQ {
  question: string;
  answer: string;
}

const FAQS: FAQ[] = [
  { question: 'How do I track my order?', answer: 'Go to My Orders, select your order, and tap "Track Order" to see real-time shipping updates.' },
  { question: 'What payment methods are accepted?', answer: 'We accept Cash on Delivery, ABA Bank transfer, Wing, and Credit/Debit cards.' },
  { question: 'How can I return a product?', answer: 'Contact our support team within 7 days of delivery with your order number and reason for return.' },
  { question: 'Do you offer warranty?', answer: 'Yes, all products come with manufacturer warranty. Duration varies by product category.' },
  { question: 'How long does delivery take?', answer: 'Delivery within Phnom Penh takes 1-2 business days. Provincial delivery takes 3-5 business days.' },
];

const HelpScreen: React.FC<Props> = () => {
  const { t } = useTranslation();
  const theme = useTheme() as { theme: AppTheme };
  const { colors, typography, spacing, borderRadius } = theme.theme;

  const [expandedFaq, setExpandedFaq] = useState<number | null>(null);
  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactMessage, setContactMessage] = useState('');
  const [isSending, setIsSending] = useState(false);

  const handleSendMessage = async () => {
    if (!contactName.trim() || !contactEmail.trim() || !contactMessage.trim()) {
      Alert.alert(t('common.error'), t('help.fillFields', { defaultValue: 'Please fill in all fields' }));
      return;
    }
    setIsSending(true);
    // Simulate sending
    setTimeout(() => {
      setIsSending(false);
      Alert.alert(t('common.success', { defaultValue: 'Success' }), t('help.messageSent', { defaultValue: 'Message sent! We\'ll get back to you soon.' }));
      setContactName('');
      setContactEmail('');
      setContactMessage('');
    }, 1500);
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* FAQ */}
        <Text style={[styles.sectionTitle, { color: colors.text, ...typography.h3 }]}>
          {t('help.faq', { defaultValue: 'FAQ' })}
        </Text>
        {FAQS.map((faq, index) => (
          <TouchableOpacity
            key={index}
            style={[styles.faqItem, { backgroundColor: colors.surface, borderRadius: borderRadius.lg, borderColor: colors.border }]}
            onPress={() => setExpandedFaq(expandedFaq === index ? null : index)}
            activeOpacity={0.7}
          >
            <View style={styles.faqHeader}>
              <Text style={[styles.faqQuestion, { color: colors.text, ...typography.body, flex: 1 }]}>{faq.question}</Text>
              <Text style={[styles.faqArrow, { color: colors.textSecondary }]}>
                {expandedFaq === index ? '▲' : '▼'}
              </Text>
            </View>
            {expandedFaq === index && (
              <Text style={[styles.faqAnswer, { color: colors.textSecondary, ...typography.body }]}>{faq.answer}</Text>
            )}
          </TouchableOpacity>
        ))}

        {/* Contact Info */}
        <Text style={[styles.sectionTitle, { color: colors.text, ...typography.h3, marginTop: 24 }]}>
          {t('help.contactUs', { defaultValue: 'Contact Us' })}
        </Text>
        <View style={[styles.contactCard, { backgroundColor: colors.surface, borderRadius: borderRadius.lg, borderColor: colors.border }]}>
          <TouchableOpacity style={styles.contactRow} onPress={() => Linking.openURL('mailto:support@klpcomputer.com')}>
            <Text style={styles.contactIcon}>📧</Text>
            <Text style={[styles.contactText, { color: colors.primary, ...typography.body }]}>support@klpcomputer.com</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.contactRow} onPress={() => Linking.openURL('tel:+85512345678')}>
            <Text style={styles.contactIcon}>📞</Text>
            <Text style={[styles.contactText, { color: colors.primary, ...typography.body }]}>+855 12 345 678</Text>
          </TouchableOpacity>
          <View style={styles.contactRow}>
            <Text style={styles.contactIcon}>📍</Text>
            <Text style={[styles.contactText, { color: colors.text, ...typography.body }]}>Phnom Penh, Cambodia</Text>
          </View>
        </View>

        {/* Send Message Form */}
        <Text style={[styles.sectionTitle, { color: colors.text, ...typography.h3, marginTop: 24 }]}>
          {t('help.sendMessage', { defaultValue: 'Send Message' })}
        </Text>
        <View style={[styles.formCard, { backgroundColor: colors.surface, borderRadius: borderRadius.lg, borderColor: colors.border }]}>
          <TextInput
            style={[styles.input, { color: colors.text, borderColor: colors.border, borderRadius: borderRadius.md, backgroundColor: colors.surfaceVariant }]}
            value={contactName}
            onChangeText={setContactName}
            placeholder={t('help.name', { defaultValue: 'Your Name' })}
            placeholderTextColor={colors.textMuted}
          />
          <TextInput
            style={[styles.input, { color: colors.text, borderColor: colors.border, borderRadius: borderRadius.md, backgroundColor: colors.surfaceVariant }]}
            value={contactEmail}
            onChangeText={setContactEmail}
            placeholder={t('help.email', { defaultValue: 'Your Email' })}
            placeholderTextColor={colors.textMuted}
            keyboardType="email-address"
            autoCapitalize="none"
          />
          <TextInput
            style={[styles.input, styles.messageInput, { color: colors.text, borderColor: colors.border, borderRadius: borderRadius.md, backgroundColor: colors.surfaceVariant, textAlignVertical: 'top' } as any]}
            value={contactMessage}
            onChangeText={setContactMessage}
            placeholder={t('help.message', { defaultValue: 'Your Message' })}
            placeholderTextColor={colors.textMuted}
            multiline
            numberOfLines={4}
          />
          <TouchableOpacity
            style={[styles.submitBtn, { backgroundColor: colors.primary, borderRadius: borderRadius.lg }]}
            onPress={handleSendMessage}
            disabled={isSending}
          >
            {isSending ? (
              <ActivityIndicator color="#FFF" />
            ) : (
              <Text style={[styles.submitBtnText, { color: '#FFF', ...typography.button }]}>
                {t('help.submit', { defaultValue: 'Submit' })}
              </Text>
            )}
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  scrollContent: { padding: 16 },
  sectionTitle: { fontWeight: '700', marginBottom: 12 },
  faqItem: { padding: 16, marginBottom: 8, borderWidth: 1 },
  faqHeader: { flexDirection: 'row', alignItems: 'center' },
  faqQuestion: { fontWeight: '600' },
  faqArrow: { fontSize: 12, marginLeft: 8 },
  faqAnswer: { marginTop: 10, lineHeight: 22 },
  contactCard: { padding: 16, borderWidth: 1 },
  contactRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  contactIcon: { fontSize: 18, marginRight: 12 },
  contactText: {},
  formCard: { padding: 16, borderWidth: 1 },
  input: { borderWidth: 1, paddingHorizontal: 14, paddingVertical: 12, marginBottom: 12 },
  messageInput: { minHeight: 100 },
  submitBtn: { paddingVertical: 14, alignItems: 'center', marginTop: 4 },
  submitBtnText: { fontWeight: '700' },
});

export default HelpScreen;
