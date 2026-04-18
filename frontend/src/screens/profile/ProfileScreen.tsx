import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  Switch,
  Modal,
  Platform,
  StatusBar,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useNavigation } from '@react-navigation/native';
import { ProfileStackParamList } from '../../navigation/types';
import { useTheme } from '../../hooks/useTheme';
import { useAuth } from '../../hooks/useAuth';
import { AppTheme } from '../../theme/lightTheme';

type Props = NativeStackScreenProps<ProfileStackParamList, 'Profile'>;

// ─── Menu item type ────────────────────────────────────────────────────────────
interface MenuItem {
  icon: string;
  label: string;
  sublabel?: string;
  screen?: keyof ProfileStackParamList;
  isToggle?: boolean;
  toggleValue?: boolean;
  onToggle?: (v: boolean) => void;
  isDestructive?: boolean;
  onPress?: () => void;
  badge?: string;
  badgeColor?: string;
}

interface MenuSection {
  title: string;
  items: MenuItem[];
}

// ─── Main ──────────────────────────────────────────────────────────────────────
const ProfileScreen: React.FC<Props> = ({ navigation }) => {
  const theme = useTheme() as { theme: AppTheme };
  const { colors, typography, borderRadius, shadows, spacing } = theme.theme;
  const { user, isAuthenticated, logout } = useAuth();
  const rootNavigation = useNavigation<any>();

  const [pushEnabled, setPushEnabled] = useState(true);
  const [emailPromo, setEmailPromo] = useState(false);
  const [showLogoutModal, setShowLogoutModal] = useState(false);

  const styles = makeStyles(colors, typography, borderRadius, shadows);

  const confirmLogout = async () => {
    setShowLogoutModal(false);
    try { await logout(); } catch { /* silent */ }
  };

  // ── Section definitions ────────────────────────────────────────────────────
  const sections: MenuSection[] = [
    {
      title: 'My Account',
      items: [
        {
          icon: '✏️',
          label: 'Edit Profile',
          sublabel: 'Update your personal information',
          screen: 'EditProfile',
        },
        {
          icon: '📍',
          label: 'My Addresses',
          sublabel: `${user?.addresses?.length ?? 0} saved address${(user?.addresses?.length ?? 0) !== 1 ? 'es' : ''}`,
          screen: 'AddressList',
        },
        {
          icon: '❤️',
          label: 'Wishlist',
          sublabel: 'Your saved items',
          screen: 'Wishlist',
        },
        {
          icon: '📦',
          label: 'My Orders',
          sublabel: 'View and track your orders',
          onPress: () => (navigation as any).getParent?.()?.navigate('OrdersTab'),
        },
      ],
    },
    {
      title: 'Preferences',
      items: [
        {
          icon: '🔒',
          label: 'Change Password',
          sublabel: 'Update your security password',
          screen: 'ChangePassword',
        },
        {
          icon: '🌐',
          label: 'Language',
          sublabel: 'English',
          screen: 'Language',
        },
        {
          icon: '🎨',
          label: 'Theme',
          sublabel: 'Light mode',
          screen: 'Theme',
        },
        {
          icon: '🔔',
          label: 'Push Notifications',
          sublabel: pushEnabled ? 'Enabled' : 'Disabled',
          isToggle: true,
          toggleValue: pushEnabled,
          onToggle: setPushEnabled,
        },
        {
          icon: '📧',
          label: 'Email Promotions',
          sublabel: emailPromo ? 'Receiving offers' : 'Not subscribed',
          isToggle: true,
          toggleValue: emailPromo,
          onToggle: setEmailPromo,
        },
      ],
    },
    {
      title: 'Support & Legal',
      items: [
        {
          icon: '❓',
          label: 'Help & Support',
          sublabel: 'FAQs, contact us',
          screen: 'Help',
        },
        {
          icon: 'ℹ️',
          label: 'About KLP Computer',
          sublabel: 'Version 1.0.0',
          screen: 'About',
          badge: 'New',
          badgeColor: colors.primary,
        },
        {
          icon: '🛡️',
          label: 'Privacy Policy',
          sublabel: 'How we use your data',
          screen: 'Privacy',
        },
      ],
    },
  ];

  // ── Render single menu row ─────────────────────────────────────────────────
  const renderMenuItem = (item: MenuItem, isLast: boolean) => (
    <TouchableOpacity
      key={item.label}
      style={[styles.menuRow, !isLast && styles.menuRowBorder]}
      onPress={() => {
        if (item.isToggle) return;
        if (item.onPress) item.onPress();
        else if (item.screen) navigation.navigate(item.screen as any);
      }}
      disabled={item.isToggle}
      activeOpacity={item.isToggle ? 1 : 0.72}
    >
      {/* Icon bubble */}
      <View style={[styles.menuIconBubble, { backgroundColor: item.isDestructive ? colors.error + '15' : colors.surfaceVariant }]}>
        <Text style={styles.menuIconText}>{item.icon}</Text>
      </View>

      {/* Label + sublabel */}
      <View style={styles.menuLabelWrap}>
        <Text style={[styles.menuLabel, item.isDestructive && { color: colors.error }]}>{item.label}</Text>
        {item.sublabel && <Text style={styles.menuSublabel}>{item.sublabel}</Text>}
      </View>

      {/* Right side */}
      {item.isToggle ? (
        <Switch
          value={item.toggleValue}
          onValueChange={item.onToggle}
          trackColor={{ true: colors.primary, false: colors.border }}
          thumbColor={Platform.OS === 'android' ? '#FFFFFF' : undefined}
        />
      ) : (
        <View style={styles.menuRight}>
          {item.badge && (
            <View style={[styles.menuBadge, { backgroundColor: item.badgeColor ?? colors.primary }]}>
              <Text style={styles.menuBadgeText}>{item.badge}</Text>
            </View>
          )}
          <Text style={[styles.menuChevron, { color: item.isDestructive ? colors.error : colors.textMuted }]}>›</Text>
        </View>
      )}
    </TouchableOpacity>
  );

  // ── Guest (unauthenticated) view ───────────────────────────────────────────
  if (!isAuthenticated) {
    const features = [
      { icon: '📦', title: 'Track Orders', desc: 'Monitor your orders in real time' },
      { icon: '❤️', title: 'Wishlist',     desc: 'Save items you love' },
      { icon: '🏷️', title: 'Deals',        desc: 'Get exclusive member offers' },
    ];
    return (
      <View style={styles.root}>
        <StatusBar barStyle="dark-content" backgroundColor={colors.surface} />
        <View style={styles.guestHeader}>
          <View style={styles.guestAvatarCircle}>
            <Text style={{ fontSize: 52 }}>👤</Text>
          </View>
          <Text style={styles.guestTitle}>Welcome!</Text>
          <Text style={styles.guestSub}>Sign in to access your profile,{'\n'}orders, and exclusive deals.</Text>
        </View>

        {/* Feature highlights */}
        <View style={styles.featureRow}>
          {features.map((f) => (
            <View key={f.title} style={styles.featureItem}>
              <View style={styles.featureIconCircle}>
                <Text style={{ fontSize: 24 }}>{f.icon}</Text>
              </View>
              <Text style={styles.featureTitle}>{f.title}</Text>
              <Text style={styles.featureDesc}>{f.desc}</Text>
            </View>
          ))}
        </View>

        {/* CTAs */}
        <View style={styles.guestBtns}>
          <TouchableOpacity
            style={[styles.guestBtnPrimary, { backgroundColor: colors.primary }]}
            onPress={() => rootNavigation.navigate('Auth')}
            activeOpacity={0.87}
          >
            <Text style={styles.guestBtnPrimaryText}>Sign In</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.guestBtnOutline, { borderColor: colors.primary }]}
            onPress={() => rootNavigation.navigate('Auth')}
            activeOpacity={0.8}
          >
            <Text style={[styles.guestBtnOutlineText, { color: colors.primary }]}>Create Account</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.guestTerms}>
          By continuing you agree to our{' '}
          <Text style={{ color: colors.primary }}>Terms of Service</Text>
          {' & '}
          <Text style={{ color: colors.primary }}>Privacy Policy</Text>
        </Text>
      </View>
    );
  }

  // ── Authenticated view ─────────────────────────────────────────────────────
  const initial = user?.name?.charAt(0)?.toUpperCase() ?? 'U';
  const memberSince = user?.created_at
    ? new Date(user.created_at).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
    : '';

  return (
    <View style={styles.root}>
      <StatusBar barStyle="dark-content" backgroundColor={colors.surface} />

      <ScrollView showsVerticalScrollIndicator={false}>

        {/* ── Hero header ── */}
        <View style={styles.heroHeader}>
          {/* Background accent */}
          <View style={[styles.heroBg, { backgroundColor: colors.primary }]} />

          <View style={styles.heroContent}>
            {/* Avatar */}
            <View style={styles.avatarWrap}>
              {user?.avatar ? (
                <Image source={{ uri: user.avatar }} style={styles.avatar} />
              ) : (
                <View style={[styles.avatarFallback, { backgroundColor: colors.primary }]}>
                  <Text style={styles.avatarInitial}>{initial}</Text>
                </View>
              )}
              <TouchableOpacity
                style={[styles.avatarEditBtn, { backgroundColor: colors.surface }]}
                onPress={() => navigation.navigate('EditProfile')}
                activeOpacity={0.85}
              >
                <Text style={{ fontSize: 14 }}>📷</Text>
              </TouchableOpacity>
            </View>

            {/* Name + email + badges */}
            <Text style={styles.heroName}>{user?.name}</Text>
            <Text style={styles.heroEmail}>{user?.email}</Text>

            <View style={styles.heroBadgeRow}>
              {user?.is_verified && (
                <View style={styles.verifiedBadge}>
                  <Text style={{ fontSize: 10 }}>✅</Text>
                  <Text style={styles.verifiedText}>Verified</Text>
                </View>
              )}
              {memberSince !== '' && (
                <View style={styles.memberBadge}>
                  <Text style={{ fontSize: 10 }}>🗓️</Text>
                  <Text style={styles.memberText}>Since {memberSince}</Text>
                </View>
              )}
            </View>
          </View>

          {/* Stats row */}
          <View style={styles.statsRow}>
            {[
              { label: 'Orders',    value: '—', icon: '📦' },
              { label: 'Wishlist',  value: '—', icon: '❤️' },
              { label: 'Addresses', value: String(user?.addresses?.length ?? 0), icon: '📍' },
            ].map((stat, i) => (
              <View key={stat.label} style={[styles.statItem, i < 2 && styles.statBorder]}>
                <Text style={styles.statIcon}>{stat.icon}</Text>
                <Text style={styles.statVal}>{stat.value}</Text>
                <Text style={styles.statLabel}>{stat.label}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* ── Quick actions ── */}
        <View style={styles.quickRow}>
          {[
            { icon: '📦', label: 'My Orders',  onPress: () => (navigation as any).getParent?.()?.navigate('OrdersTab') },
            { icon: '❤️', label: 'Wishlist',   onPress: () => navigation.navigate('Wishlist') },
            { icon: '📍', label: 'Addresses',  onPress: () => navigation.navigate('AddressList') },
            { icon: '✏️', label: 'Edit Profile', onPress: () => navigation.navigate('EditProfile') },
          ].map((q) => (
            <TouchableOpacity key={q.label} style={styles.quickItem} onPress={q.onPress} activeOpacity={0.8}>
              <View style={[styles.quickIconCircle, { backgroundColor: colors.primary + '12' }]}>
                <Text style={{ fontSize: 22 }}>{q.icon}</Text>
              </View>
              <Text style={styles.quickLabel}>{q.label}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* ── Menu sections ── */}
        {sections.map((section) => (
          <View key={section.title} style={styles.section}>
            <Text style={styles.sectionTitle}>{section.title}</Text>
            <View style={[styles.sectionCard, shadows.sm]}>
              {section.items.map((item, idx) =>
                renderMenuItem(item, idx === section.items.length - 1)
              )}
            </View>
          </View>
        ))}

        {/* ── Logout button ── */}
        <View style={styles.section}>
          <View style={[styles.sectionCard, shadows.sm]}>
            <TouchableOpacity
              style={styles.menuRow}
              onPress={() => setShowLogoutModal(true)}
              activeOpacity={0.75}
            >
              <View style={[styles.menuIconBubble, { backgroundColor: colors.error + '15' }]}>
                <Text style={styles.menuIconText}>🚪</Text>
              </View>
              <View style={styles.menuLabelWrap}>
                <Text style={[styles.menuLabel, { color: colors.error }]}>Log Out</Text>
                <Text style={styles.menuSublabel}>Sign out of your account</Text>
              </View>
              <Text style={[styles.menuChevron, { color: colors.error }]}>›</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* App version */}
        <Text style={styles.versionText}>KLP Computer  ·  Version 1.0.0</Text>

        <View style={{ height: 32 }} />
      </ScrollView>

      {/* ── Logout modal ── */}
      <Modal visible={showLogoutModal} transparent animationType="fade">
        <View style={styles.overlay}>
          <View style={styles.modalBox}>
            <View style={styles.modalIconCircle}>
              <Text style={{ fontSize: 36 }}>👋</Text>
            </View>
            <Text style={styles.modalTitle}>Log Out?</Text>
            <Text style={styles.modalSub}>
              Are you sure you want to log out of your account?
            </Text>
            <TouchableOpacity
              style={[styles.modalBtnPrimary, { backgroundColor: colors.error }]}
              onPress={confirmLogout}
              activeOpacity={0.87}
            >
              <Text style={styles.modalBtnPrimaryText}>Yes, Log Out</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.modalBtnCancel}
              onPress={() => setShowLogoutModal(false)}
              activeOpacity={0.8}
            >
              <Text style={[styles.modalBtnCancelText, { color: colors.textSecondary }]}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
};

// ─── Styles ───────────────────────────────────────────────────────────────────
const makeStyles = (
  colors: AppTheme['colors'],
  typography: AppTheme['typography'],
  borderRadius: AppTheme['borderRadius'],
  shadows: AppTheme['shadows'],
) =>
  StyleSheet.create({
    root: { flex: 1, backgroundColor: colors.background },

    // ── Guest ──
    guestHeader: {
      alignItems: 'center',
      paddingTop: Platform.OS === 'ios' ? 80 : 48,
      paddingBottom: 28,
      paddingHorizontal: 32,
    },
    guestAvatarCircle: {
      width: 120,
      height: 120,
      borderRadius: 60,
      backgroundColor: colors.surfaceVariant,
      justifyContent: 'center',
      alignItems: 'center',
      marginBottom: 20,
    },
    guestTitle: {
      fontFamily: typography.fontFamily.bold,
      fontSize: 26,
      color: colors.text,
      marginBottom: 10,
    },
    guestSub: {
      fontFamily: typography.fontFamily.regular,
      fontSize: 15,
      color: colors.textSecondary,
      textAlign: 'center',
      lineHeight: 22,
    },
    featureRow: {
      flexDirection: 'row',
      paddingHorizontal: 16,
      gap: 10,
      marginBottom: 32,
    },
    featureItem: {
      flex: 1,
      backgroundColor: colors.surface,
      borderRadius: 14,
      padding: 14,
      alignItems: 'center',
      gap: 6,
    },
    featureIconCircle: {
      width: 48,
      height: 48,
      borderRadius: 24,
      backgroundColor: colors.primary + '12',
      justifyContent: 'center',
      alignItems: 'center',
      marginBottom: 4,
    },
    featureTitle: {
      fontFamily: typography.fontFamily.bold,
      fontSize: 12,
      color: colors.text,
      textAlign: 'center',
    },
    featureDesc: {
      fontFamily: typography.fontFamily.regular,
      fontSize: 10,
      color: colors.textMuted,
      textAlign: 'center',
      lineHeight: 13,
    },
    guestBtns: {
      paddingHorizontal: 24,
      gap: 12,
    },
    guestBtnPrimary: {
      borderRadius: 14,
      paddingVertical: 15,
      alignItems: 'center',
    },
    guestBtnPrimaryText: {
      fontFamily: typography.fontFamily.bold,
      fontSize: 16,
      color: '#FFFFFF',
    },
    guestBtnOutline: {
      borderRadius: 14,
      paddingVertical: 13,
      alignItems: 'center',
      borderWidth: 1.5,
    },
    guestBtnOutlineText: {
      fontFamily: typography.fontFamily.semiBold,
      fontSize: 15,
    },
    guestTerms: {
      fontFamily: typography.fontFamily.regular,
      fontSize: 12,
      color: colors.textMuted,
      textAlign: 'center',
      marginTop: 20,
      lineHeight: 18,
      paddingHorizontal: 32,
    },

    // ── Authenticated hero ──
    heroHeader: {
      backgroundColor: colors.surface,
      marginBottom: 12,
      overflow: 'hidden',
    },
    heroBg: {
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      height: 110,
      opacity: 0.12,
    },
    heroContent: {
      alignItems: 'center',
      paddingTop: Platform.OS === 'ios' ? 60 : 24,
      paddingBottom: 20,
      paddingHorizontal: 20,
    },
    avatarWrap: {
      position: 'relative',
      marginBottom: 12,
    },
    avatar: {
      width: 90,
      height: 90,
      borderRadius: 45,
      borderWidth: 3,
      borderColor: colors.surface,
    },
    avatarFallback: {
      width: 90,
      height: 90,
      borderRadius: 45,
      justifyContent: 'center',
      alignItems: 'center',
      borderWidth: 3,
      borderColor: colors.surface,
    },
    avatarInitial: {
      fontSize: 36,
      color: '#FFFFFF',
      fontFamily: typography.fontFamily.bold,
    },
    avatarEditBtn: {
      position: 'absolute',
      bottom: 2,
      right: 2,
      width: 30,
      height: 30,
      borderRadius: 15,
      justifyContent: 'center',
      alignItems: 'center',
      borderWidth: 2,
      borderColor: colors.border,
    },
    heroName: {
      fontFamily: typography.fontFamily.bold,
      fontSize: 22,
      color: colors.text,
      marginBottom: 4,
      letterSpacing: -0.3,
    },
    heroEmail: {
      fontFamily: typography.fontFamily.regular,
      fontSize: 13,
      color: colors.textSecondary,
      marginBottom: 10,
    },
    heroBadgeRow: {
      flexDirection: 'row',
      gap: 8,
    },
    verifiedBadge: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
      backgroundColor: '#DCFCE7',
      borderRadius: 999,
      paddingHorizontal: 10,
      paddingVertical: 4,
    },
    verifiedText: {
      fontFamily: typography.fontFamily.semiBold,
      fontSize: 11,
      color: '#16A34A',
    },
    memberBadge: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
      backgroundColor: colors.primary + '15',
      borderRadius: 999,
      paddingHorizontal: 10,
      paddingVertical: 4,
    },
    memberText: {
      fontFamily: typography.fontFamily.semiBold,
      fontSize: 11,
      color: colors.primary,
    },

    // Stats
    statsRow: {
      flexDirection: 'row',
      borderTopWidth: StyleSheet.hairlineWidth,
      borderTopColor: colors.border,
      paddingVertical: 14,
    },
    statItem: {
      flex: 1,
      alignItems: 'center',
      gap: 3,
    },
    statBorder: {
      borderRightWidth: StyleSheet.hairlineWidth,
      borderRightColor: colors.border,
    },
    statIcon: { fontSize: 18 },
    statVal: {
      fontFamily: typography.fontFamily.bold,
      fontSize: 18,
      color: colors.text,
    },
    statLabel: {
      fontFamily: typography.fontFamily.regular,
      fontSize: 11,
      color: colors.textMuted,
    },

    // Quick actions
    quickRow: {
      flexDirection: 'row',
      backgroundColor: colors.surface,
      borderRadius: 16,
      marginHorizontal: 14,
      marginBottom: 14,
      paddingVertical: 16,
      paddingHorizontal: 8,
      justifyContent: 'space-around',
    },
    quickItem: {
      alignItems: 'center',
      gap: 6,
      flex: 1,
    },
    quickIconCircle: {
      width: 52,
      height: 52,
      borderRadius: 26,
      justifyContent: 'center',
      alignItems: 'center',
      marginBottom: 2,
    },
    quickLabel: {
      fontFamily: typography.fontFamily.medium,
      fontSize: 11,
      color: colors.textSecondary,
      textAlign: 'center',
    },

    // Sections
    section: {
      marginHorizontal: 14,
      marginBottom: 14,
    },
    sectionTitle: {
      fontFamily: typography.fontFamily.bold,
      fontSize: 13,
      color: colors.textMuted,
      textTransform: 'uppercase',
      letterSpacing: 0.8,
      marginBottom: 8,
      marginLeft: 4,
    },
    sectionCard: {
      backgroundColor: colors.surface,
      borderRadius: 16,
      overflow: 'hidden',
    },

    // Menu rows
    menuRow: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 14,
      paddingVertical: 13,
      gap: 12,
    },
    menuRowBorder: {
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: colors.border,
    },
    menuIconBubble: {
      width: 38,
      height: 38,
      borderRadius: 11,
      justifyContent: 'center',
      alignItems: 'center',
    },
    menuIconText: { fontSize: 18 },
    menuLabelWrap: { flex: 1 },
    menuLabel: {
      fontFamily: typography.fontFamily.semiBold,
      fontSize: 14,
      color: colors.text,
    },
    menuSublabel: {
      fontFamily: typography.fontFamily.regular,
      fontSize: 12,
      color: colors.textMuted,
      marginTop: 1,
    },
    menuRight: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
    },
    menuBadge: {
      borderRadius: 999,
      paddingHorizontal: 7,
      paddingVertical: 2,
    },
    menuBadgeText: {
      fontFamily: typography.fontFamily.bold,
      fontSize: 10,
      color: '#FFFFFF',
    },
    menuChevron: {
      fontSize: 22,
      fontFamily: typography.fontFamily.regular,
      marginTop: -1,
    },

    // Version text
    versionText: {
      fontFamily: typography.fontFamily.regular,
      fontSize: 12,
      color: colors.textMuted,
      textAlign: 'center',
      marginBottom: 4,
    },

    // Logout modal
    overlay: {
      flex: 1,
      backgroundColor: 'rgba(0,0,0,0.5)',
      justifyContent: 'center',
      alignItems: 'center',
      paddingHorizontal: 32,
    },
    modalBox: {
      width: '100%',
      backgroundColor: colors.surface,
      borderRadius: 24,
      padding: 28,
      alignItems: 'center',
    },
    modalIconCircle: {
      width: 80,
      height: 80,
      borderRadius: 40,
      backgroundColor: colors.error + '12',
      justifyContent: 'center',
      alignItems: 'center',
      marginBottom: 16,
    },
    modalTitle: {
      fontFamily: typography.fontFamily.bold,
      fontSize: 20,
      color: colors.text,
      marginBottom: 8,
    },
    modalSub: {
      fontFamily: typography.fontFamily.regular,
      fontSize: 14,
      color: colors.textSecondary,
      textAlign: 'center',
      lineHeight: 21,
      marginBottom: 24,
    },
    modalBtnPrimary: {
      width: '100%',
      borderRadius: 14,
      paddingVertical: 14,
      alignItems: 'center',
      marginBottom: 10,
    },
    modalBtnPrimaryText: {
      fontFamily: typography.fontFamily.bold,
      fontSize: 16,
      color: '#FFFFFF',
    },
    modalBtnCancel: {
      width: '100%',
      paddingVertical: 12,
      alignItems: 'center',
    },
    modalBtnCancelText: {
      fontFamily: typography.fontFamily.semiBold,
      fontSize: 15,
    },
  });

export default ProfileScreen;