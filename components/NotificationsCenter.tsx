import { useTheme } from "@/contexts/ThemeContext";
import { clearAllNotifications, deleteNotification, getNotifications, markAllAsRead, markAsRead, Notification } from "@/utils/notificationsStorage";
import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect, useRouter } from "expo-router";
import moment from "moment";
import { useCallback, useState } from "react";
import { Alert, FlatList, RefreshControl, StatusBar, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function NotificationsCenter() {
  const router = useRouter();
  const { colors, getFontSize, isDark } = useTheme();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  const handleBack = () => {
    try {
      router.back();
    } catch {
      router.replace("/(tabs)");
    }
  };

  const loadNotifications = async (isRefresh = false) => {
    try {
      if (!isRefresh) setLoading(true);
      const notifs = await getNotifications();
      setNotifications(notifs);
      setUnreadCount(notifs.filter((n) => !n.read).length);
    } catch (error) {
      console.error("Error loading notifications:", error);
    } finally {
      setLoading(false);
      if (isRefresh) setRefreshing(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadNotifications();
    }, [])
  );

  const onRefresh = () => {
    setRefreshing(true);
    loadNotifications(true);
  };

  const handleMarkAsRead = async (notificationId: string) => {
    await markAsRead(notificationId);
    loadNotifications();
  };

  const handleMarkAllAsRead = async () => {
    await markAllAsRead();
    loadNotifications();
  };

  const handleDelete = async (notificationId: string) => {
    await deleteNotification(notificationId);
    loadNotifications();
  };

  const handleClearAll = () => {
    Alert.alert("Clear All Notifications", "Are you sure you want to clear all notifications?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Clear All",
        style: "destructive",
        onPress: async () => {
          await clearAllNotifications();
          loadNotifications();
        }
      }
    ]);
  };

  const getNotificationIcon = (type: Notification["type"]) => {
    switch (type) {
      case "breaking":
        return "flash";
      case "news":
        return "newspaper";
      case "update":
        return "arrow-up-circle";
      default:
        return "information-circle";
    }
  };

  const getNotificationColor = (_type: Notification["type"]) => colors.primary;

  const renderNotification = ({ item }: { item: Notification }) => {
    const iconName = getNotificationIcon(item.type);
    const iconColor = getNotificationColor(item.type);

    return (
      <TouchableOpacity
        onPress={() => {
          if (!item.read) {
            handleMarkAsRead(item.id);
          }
          if (item.link) {
            try {
              router.push(item.link as any);
            } catch (error) {
              console.error("Error navigating to link:", error);
            }
          }
        }}
        activeOpacity={0.7}
        style={{
          backgroundColor: colors.card,
          marginHorizontal: 16,
          marginBottom: 12,
          borderRadius: 24,
          borderWidth: 1,
          borderColor: item.read ? colors.border : colors.primary,
          shadowColor: "#000",
          shadowOpacity: 0.05,
          shadowRadius: 8,
          shadowOffset: { width: 0, height: 4 },
          elevation: 3,
        }}
      >
        <View style={{ flexDirection: "row", paddingHorizontal: 16, paddingVertical: 16 }}>
          <View
            style={{
              width: 48,
              height: 48,
              borderRadius: 16,
              alignItems: "center",
              justifyContent: "center",
              marginRight: 16,
              backgroundColor: "rgba(255, 102, 0, 0.15)",
            }}
          >
            <Ionicons name={iconName} size={24} color={iconColor} />
          </View>

          <View style={{ flex: 1 }}>
            <View style={{ flexDirection: "row", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 6 }}>
              <Text
                style={{
                  fontSize: getFontSize("md"),
                  fontWeight: "600",
                  color: colors.text,
                  flex: 1,
                }}
              >
                {item.title}
              </Text>
              {!item.read && <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: colors.primary, marginLeft: 8 }} />}
            </View>
            <Text style={{ color: colors.muted, fontSize: getFontSize("sm"), marginBottom: 12 }}>{item.message}</Text>
            <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
              <Text style={{ color: colors.muted, fontSize: getFontSize("xs") }}>{moment(item.timestamp).fromNow()}</Text>
              <TouchableOpacity onPress={() => handleDelete(item.id)} style={{ padding: 4 }} activeOpacity={0.7}>
                <Ionicons name="close" size={16} color={colors.muted} />
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  if (loading) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: colors.screen }}>
        <StatusBar barStyle={isDark ? "light-content" : "dark-content"} />
        <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
          <Text style={{ color: colors.muted }}>Loading notifications...</Text>
        </View>
      </SafeAreaView>
    );
  }

  const totalCount = notifications.length;
  const readCount = notifications.filter((n) => n.read).length;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.screen }}>
      <StatusBar barStyle={isDark ? "light-content" : "dark-content"} />

      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          paddingHorizontal: 16,
          paddingVertical: 18
        }}
      >
        <View style={{ flexDirection: "row", alignItems: "center" }}>
          <TouchableOpacity onPress={handleBack} style={{ marginRight: 12 }}>
            <Ionicons name="chevron-back" size={22} color={colors.text} />
          </TouchableOpacity>
          <Text style={{ color: colors.text, fontSize: getFontSize("lg"), fontWeight: "700" }}>
            Notifications
          </Text>
          {unreadCount > 0 && (
            <View style={{ backgroundColor: colors.primary, paddingHorizontal: 8, paddingVertical: 2, borderRadius: 12, marginLeft: 8 }}>
              <Text style={{ color: "#fff", fontSize: getFontSize("xs"), fontWeight: "700" }}>{unreadCount}</Text>
            </View>
          )}
        </View>
        {notifications.length > 0 && (
          <View style={{ flexDirection: "row", alignItems: "center" }}>
            <TouchableOpacity onPress={handleMarkAllAsRead} style={{ marginRight: 16 }}>
              <Text style={{ color: colors.muted, fontWeight: "600" }}>Mark all read</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={handleClearAll}>
              <Text style={{ color: colors.primary, fontWeight: "600" }}>Clear all</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>

      {notifications.length > 0 && (
        <View style={{ paddingHorizontal: 16, paddingBottom: 12 }}>
          <View
            style={{
              backgroundColor: colors.card,
              borderRadius: 20,
              padding: 16,
              borderWidth: 1,
              borderColor: colors.border,
              flexDirection: "row",
              justifyContent: "space-between"
            }}
          >
            <View>
              <Text style={{ color: colors.muted, fontSize: getFontSize("sm") }}>Total</Text>
              <Text style={{ color: colors.text, fontSize: getFontSize("xl"), fontWeight: "700" }}>{totalCount}</Text>
            </View>
            <View>
              <Text style={{ color: colors.muted, fontSize: getFontSize("sm") }}>Unread</Text>
              <Text style={{ color: colors.primary, fontSize: getFontSize("xl"), fontWeight: "700" }}>{unreadCount}</Text>
            </View>
            <View>
              <Text style={{ color: colors.muted, fontSize: getFontSize("sm") }}>Read</Text>
              <Text style={{ color: colors.text, fontSize: getFontSize("xl"), fontWeight: "700" }}>{readCount}</Text>
            </View>
          </View>
        </View>
      )}

      <FlatList
        data={notifications}
        renderItem={renderNotification}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{
          paddingTop: 8,
          paddingBottom: 80,
          flexGrow: notifications.length === 0 ? 1 : 0
        }}
        ListEmptyComponent={() => (
          <View style={{ flex: 1, justifyContent: "center", alignItems: "center", paddingHorizontal: 32 }}>
            <View
              style={{
                width: 160,
                height: 160,
                borderRadius: 80,
                backgroundColor: "rgba(255, 102, 0, 0.08)",
                alignItems: "center",
                justifyContent: "center"
              }}
            >
              <Ionicons name="notifications-off" size={64} color={colors.primary} />
            </View>
            <Text style={{ color: colors.text, fontSize: getFontSize("lg"), fontWeight: "700", marginTop: 24 }}>
              No notifications found!
            </Text>
            <Text style={{ color: colors.muted, textAlign: "center", marginTop: 8 }}>
              You haven&apos;t received any notifications yet. Make sure you have turned on the notifications from settings.
            </Text>
          </View>
        )}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      />
    </SafeAreaView>
  );
}

