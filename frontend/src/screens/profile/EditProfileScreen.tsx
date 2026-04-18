import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Image,
  ActivityIndicator,
  Alert,
  Platform,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useTranslation } from 'react-i18next';
import * as ImagePicker from 'expo-image-picker';
import { ProfileStackParamList } from '../../navigation/types';
import { useTheme } from '../../hooks/useTheme';
import { useAuth } from '../../hooks/useAuth';
import { userService } from '../../api/services/userService';
import { AppTheme } from '../../theme/lightTheme';

type Props = NativeStackScreenProps<ProfileStackParamList, 'EditProfile'>;

const GENDERS = [
  { key: 'male', label: 'Male' },
  { key: 'female', label: 'Female' },
  { key: 'other', label: 'Other' },
] as const;

const EditProfileScreen: React.FC<Props> = ({ navigation }) => {
  const { t } = useTranslation();
  const theme = useTheme() as { theme: AppTheme };
  const { colors, typography, spacing, borderRadius } = theme.theme;
  const { user, refreshUser } = useAuth();

  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [gender, setGender] = useState<'male' | 'female' | 'other' | undefined>(user?.gender);
  const [dateOfBirth, setDateOfBirth] = useState(user?.date_of_birth || '');
  const [avatarUri, setAvatarUri] = useState(user?.avatar || '');
  const [isSaving, setIsSaving] = useState(false);
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);

  const handlePickImage = () => {
    Alert.alert(
      t('profile.changePhoto', { defaultValue: 'Change Photo' }),
      '',
      [
        {
          text: t('profile.camera', { defaultValue: 'Camera' }),
          onPress: async () => {
            const result = await ImagePicker.launchCameraAsync({ quality: 0.8 });
            if (!result.canceled && result.assets?.[0]) {
              handleImageResult(result.assets[0]);
            }
          },
        },
        {
          text: t('profile.gallery', { defaultValue: 'Gallery' }),
          onPress: async () => {
            const result = await ImagePicker.launchImageLibraryAsync({
              mediaTypes: ImagePicker.MediaTypeOptions.Images,
              quality: 0.8,
            });
            if (!result.canceled && result.assets?.[0]) {
              handleImageResult(result.assets[0]);
            }
          },
        },
        { text: t('common.cancel'), style: 'cancel' },
      ],
    );
  };

  const handleImageResult = async (asset: ImagePicker.ImagePickerAsset) => {
    setAvatarUri(asset.uri || '');

    if (asset.uri) {
      setIsUploadingAvatar(true);
      try {
        const formData = new FormData();
        formData.append('avatar', {
          uri: asset.uri,
          type: asset.mimeType || 'image/jpeg',
          name: asset.fileName || 'avatar.jpg',
        } as any);
        await userService.uploadAvatar(formData);
      } catch {
        Alert.alert(t('common.error'), t('profile.avatarError', { defaultValue: 'Failed to upload avatar' }));
      } finally {
        setIsUploadingAvatar(false);
      }
    }
  };

  const handleSave = async () => {
    if (!name.trim()) {
      Alert.alert(t('common.error'), t('profile.nameRequired', { defaultValue: 'Name is required' }));
      return;
    }
    setIsSaving(true);
    try {
      await userService.updateProfile({
        name: name.trim(),
        phone: phone.trim() || undefined,
        gender,
        date_of_birth: dateOfBirth || undefined,
      });
      if (refreshUser) await refreshUser();
      Alert.alert(t('common.success', { defaultValue: 'Success' }), t('profile.updated', { defaultValue: 'Profile updated' }));
      navigation.goBack();
    } catch (err: any) {
      Alert.alert(t('common.error'), err?.response?.data?.message || t('profile.updateError', { defaultValue: 'Failed to update' }));
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Avatar */}
        <TouchableOpacity style={styles.avatarSection} onPress={handlePickImage}>
          {avatarUri ? (
            <Image source={{ uri: avatarUri }} style={styles.avatar} />
          ) : (
            <View style={[styles.avatarPlaceholder, { backgroundColor: colors.primary }]}>
              <Text style={styles.avatarInitial}>{name.charAt(0)?.toUpperCase() || 'U'}</Text>
            </View>
          )}
          {isUploadingAvatar && (
            <View style={[styles.avatarOverlay, { borderRadius: 50 }]}>
              <ActivityIndicator color="#FFF" />
            </View>
          )}
          <Text style={[styles.changePhotoText, { color: colors.primary, ...typography.body }]}>
            {t('profile.changePhoto', { defaultValue: 'Change Photo' })}
          </Text>
        </TouchableOpacity>

        {/* Name */}
        <View style={styles.inputGroup}>
          <Text style={[styles.inputLabel, { color: colors.text, ...typography.caption }]}>{t('profile.name', { defaultValue: 'Name' })} *</Text>
          <TextInput
            style={[styles.input, { color: colors.text, borderColor: colors.border, borderRadius: borderRadius.md, backgroundColor: colors.surfaceVariant }]}
            value={name}
            onChangeText={setName}
            placeholder={t('profile.namePlaceholder', { defaultValue: 'Your name' })}
            placeholderTextColor={colors.textMuted}
          />
        </View>

        {/* Email (readonly) */}
        <View style={styles.inputGroup}>
          <Text style={[styles.inputLabel, { color: colors.text, ...typography.caption }]}>{t('profile.email', { defaultValue: 'Email' })}</Text>
          <TextInput
            style={[styles.input, styles.readonlyInput, { color: colors.textMuted, borderColor: colors.border, borderRadius: borderRadius.md, backgroundColor: colors.surfaceVariant }]}
            value={user?.email}
            editable={false}
          />
        </View>

        {/* Phone */}
        <View style={styles.inputGroup}>
          <Text style={[styles.inputLabel, { color: colors.text, ...typography.caption }]}>{t('profile.phone', { defaultValue: 'Phone' })}</Text>
          <TextInput
            style={[styles.input, { color: colors.text, borderColor: colors.border, borderRadius: borderRadius.md, backgroundColor: colors.surfaceVariant }]}
            value={phone}
            onChangeText={setPhone}
            placeholder="+855"
            placeholderTextColor={colors.textMuted}
            keyboardType="phone-pad"
          />
        </View>

        {/* Gender */}
        <View style={styles.inputGroup}>
          <Text style={[styles.inputLabel, { color: colors.text, ...typography.caption }]}>{t('profile.gender', { defaultValue: 'Gender' })}</Text>
          <View style={styles.radioRow}>
            {GENDERS.map((g) => (
              <TouchableOpacity
                key={g.key}
                style={[styles.radioOption, { borderColor: gender === g.key ? colors.primary : colors.border, borderRadius: borderRadius.md }]}
                onPress={() => setGender(g.key)}
              >
                <View style={[styles.radio, { borderColor: gender === g.key ? colors.primary : colors.textMuted }]}>
                  {gender === g.key && <View style={[styles.radioInner, { backgroundColor: colors.primary }]} />}
                </View>
                <Text style={[styles.radioLabel, { color: colors.text, ...typography.body }]}>{g.label}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Date of Birth */}
        <View style={styles.inputGroup}>
          <Text style={[styles.inputLabel, { color: colors.text, ...typography.caption }]}>{t('profile.dob', { defaultValue: 'Date of Birth' })}</Text>
          <TextInput
            style={[styles.input, { color: colors.text, borderColor: colors.border, borderRadius: borderRadius.md, backgroundColor: colors.surfaceVariant }]}
            value={dateOfBirth}
            onChangeText={setDateOfBirth}
            placeholder="YYYY-MM-DD"
            placeholderTextColor={colors.textMuted}
          />
        </View>
      </ScrollView>

      <View style={[styles.bottomBar, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <TouchableOpacity
          style={[styles.saveBtn, { backgroundColor: colors.primary, borderRadius: borderRadius.lg }]}
          onPress={handleSave}
          disabled={isSaving}
        >
          {isSaving ? (
            <ActivityIndicator color="#FFF" />
          ) : (
            <Text style={[styles.saveBtnText, { color: '#FFF', ...typography.button }]}>
              {t('common.save', { defaultValue: 'Save' })}
            </Text>
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  scrollContent: { padding: 16, paddingBottom: 100 },
  avatarSection: { alignItems: 'center', marginBottom: 24 },
  avatar: { width: 100, height: 100, borderRadius: 50 },
  avatarPlaceholder: { width: 100, height: 100, borderRadius: 50, justifyContent: 'center', alignItems: 'center' },
  avatarInitial: { fontSize: 40, color: '#FFF', fontWeight: '700' },
  avatarOverlay: { position: 'absolute', top: 0, width: 100, height: 100, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'center', alignItems: 'center' },
  changePhotoText: { marginTop: 8 },
  inputGroup: { marginBottom: 16 },
  inputLabel: { marginBottom: 6, fontWeight: '600' },
  input: { borderWidth: 1, paddingHorizontal: 14, paddingVertical: 12 },
  readonlyInput: { opacity: 0.6 },
  radioRow: { flexDirection: 'row', gap: 8 },
  radioOption: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14, paddingVertical: 10, borderWidth: 1, flex: 1 },
  radio: { width: 18, height: 18, borderRadius: 9, borderWidth: 2, justifyContent: 'center', alignItems: 'center', marginRight: 8 },
  radioInner: { width: 8, height: 8, borderRadius: 4 },
  radioLabel: {},
  bottomBar: { position: 'absolute', bottom: 0, left: 0, right: 0, padding: 16, borderTopWidth: 1 },
  saveBtn: { paddingVertical: 14, alignItems: 'center' },
  saveBtnText: { fontWeight: '700' },
});

export default EditProfileScreen;
