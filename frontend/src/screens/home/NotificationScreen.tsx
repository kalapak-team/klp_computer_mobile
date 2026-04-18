import React, { useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  RefreshControl,
  ActivityIndicator,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useTranslation } from 'react-i18next';
import { HomeStackParamList } from '../../navigation/types';
import { useTheme } from '../../hooks/useTheme';
import { useNotifications } from '../../hooks/useNotifications';
import { Notification } from '../../types/notification';
import { timeAgo } from '../../utils/formatDate';
import { AppTheme } from '../../theme/lightTheme';

type Props = NativeStackScreenProps<HomeStackParamList, 'Notification'>;

const getNotificationIcon = (type: string): string => {
  switch (type) {
    case 'order': return '📦';
    case 'payment': return '💳';
    case 'promotion': return '🎉';
    case 'delivery': return '🚚';
    case 'review': return '⭐';
    default: return '🔔';
  }
};

const NotificationScreen: React.FC<Props> = ({ navigation }) => {
  const { t } = useTranslation();
  const theme = useTheme() as { theme: AppTheme };
  const { colors, typography, spacing, borderRadius } = theme.theme;
  const {
    notifications,
    isLoading,
    fetchNotifications,
    markAsRead,
    markAllRead,
  } = useNotifications();

  const [refreshing, setRefreshing] = React.useState(false);

  useEffect(() => {
    fetchNotifications();
  }, [fetchNotifications]);

  React.useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <TouchableOpacity onPress={handleMarkAllRead} style={{ paddingHorizontal: spacing.base }}>
          <Text style={{ fontFamily: typography.fontFamily.medium, fontSize: typography.fontSize.sm, color: colors.primary }}>
            {t('notification.markAllRead', { defaultValue: 'Mark all read' })}
          </Text>
        </TouchableOpacity>
      ),
    });
  }, [navigation]);

  const handleMarkAllRead = async () => {
    await markAllRead();
  };

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await fetchNotifications();
    setRefreshing(false);
  }, [fetchNotifications]);

  const handleNotificationPress = async (notification: Notification) => {
    if (!notification.read_at) {
      await markAsRead(notification.id);
    }
    // Navigate based on notification type/data if needed
  };

  const styles = makeStyles(colors, typography, spacing, borderRadius);

  const renderItem = ({ item }: { item: Notification }) => {
    const isUnread = !item.read_at;
    return (
      <TouchableOpacity
        style={[styles.notificationItem, isUnread && styles.notificationUnread]}
        onPress={() => handleNotificationPress(item)}
        activeOpacity={0.7}
      >
        <View style={styles.iconContainer}>
          <Text style={styles.notifIcon}>{getNotificationIcon(item.type)}</Text>
        </View>
        <View style={styles.notifContent}>
          <View style={styles.notifHeader}>
            <Text style={[styles.notifTitle, isUnread && styles.notifTitleUnread]} numberOfLines={1}>
              {item.title}
            </Text>
            {isUnread && <View style={styles.unreadDot} />}
          </View>
          <Text style={styles.notifMessage} numberOfLines={2}>{item.message}</Text>
          <Text style={styles.notifTime}>{timeAgo(item.created_at)}</Text>
        </View>
      </TouchableOpacity>
    );
  };

  if (isLoading && notifications.length === 0) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={notifications}
        renderItem={renderItem}
        keyExtractor={(item) => item.id}
        contentContainerStyle={notifications.length === 0 ? styles.emptyList : styles.list}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[colors.primary]} />
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyIcon}>🔔</Text>
            <Text style={styles.emptyTitle}>
              {t('notification.empty', { defaultValue: 'No Notifications' })}
            </Text>
            <Text style={styles.emptyDescription}>
              {t('notification.emptyDescription', { defaultValue: "You're all caught up! Check back later." })}
            </Text>
          </View>
        }
        ItemSeparatorComponent={() => <View style={styles.separator} />}
      />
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
    centerContainer: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      backgroundColor: colors.background,
    },
    list: {
      paddingVertical: spacing.sm,
    },
    emptyList: {
      flex: 1,
    },
    notificationItem: {
      flexDirection: 'row',
      paddingHorizontal: spacing.screenPadding,
      paddingVertical: spacing.md,
      backgroundColor: colors.surface,
    },
    notificationUnread: {
      backgroundColor: colors.primary + '08',
    },
    iconContainer: {
      width: 44,
      height: 44,
      borderRadius: borderRadius.lg,
      backgroundColor: colors.surfaceVariant,
      justifyContent: 'center',
      alignItems: 'center',
      marginRight: spacing.md,
    },
    notifIcon: {
      fontSize: 20,
    },
    notifContent: {
      flex: 1,
    },
    notifHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: 2,
    },
    notifTitle: {
      flex: 1,
      fontFamily: typography.fontFamily.medium,
      fontSize: typography.fontSize.base,
      color: colors.text,
    },
    notifTitleUnread: {
      fontFamily: typography.fontFamily.semiBold,
    },
    unreadDot: {
      width: 8,
      height: 8,
      borderRadius: 4,
      backgroundColor: colors.primary,
      marginLeft: spacing.sm,
    },
    notifMessage: {
      fontFamily: typography.fontFamily.regular,
      fontSize: typography.fontSize.sm,
      color: colors.textSecondary,
      marginBottom: spacing.xs,
      lineHeight: typography.lineHeight.sm,
    },
    notifTime: {
      fontFamily: typography.fontFamily.regular,
      fontSize: typography.fontSize.xs,
      color: colors.textMuted,
    },
    separator: {
      height: 1,
      backgroundColor: colors.border,
      marginLeft: spacing.screenPadding + 44 + 12,
    },
    emptyContainer: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      paddingHorizontal: spacing['3xl'],
    },
    emptyIcon: {
      fontSize: 56,
      marginBottom: spacing.base,
    },
    emptyTitle: {
      fontFamily: typography.fontFamily.semiBold,
      fontSize: typography.fontSize.lg,
      color: colors.text,
      marginBottom: spacing.sm,
    },
    emptyDescription: {
      fontFamily: typography.fontFamily.regular,
      fontSize: typography.fontSize.base,
      color: colors.textSecondary,
      textAlign: 'center',
    },
  });

export default NotificationScreen;
