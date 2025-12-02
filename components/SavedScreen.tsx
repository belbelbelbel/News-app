import { useLanguage } from "@/contexts/LanguageContext";
import { useTheme } from "@/contexts/ThemeContext";
import { getSavedArticles, removeArticle, SavedArticle } from "@/utils/storage";
import { hasAccount } from "@/utils/userStorage";
import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect, useRouter } from "expo-router";
import moment from "moment";
import { useCallback, useState } from "react";
import {
  Alert,
  FlatList,
  Image,
  RefreshControl,
  StatusBar,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function SavedScreen() {
  const router = useRouter();
  const { colors, getFontSize, isDark } = useTheme();
  const { t } = useLanguage();
  const [savedArticles, setSavedArticles] = useState<SavedArticle[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadSavedArticles = async (isRefresh = false) => {
    try {
      if (!isRefresh) setLoading(true);
      const articles = await getSavedArticles();
      setSavedArticles(articles);
    } catch (error) {
      console.error("Error loading saved articles:", error);
    } finally {
      setLoading(false);
      if (isRefresh) setRefreshing(false);
    }
  };

  const handleRemoveArticle = async (articleId: string) => {
    try {
      await removeArticle(articleId);
      setSavedArticles((prev) => prev.filter((article) => article.article_id !== articleId));
    } catch (error) {
      console.error("Error removing article:", error);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadSavedArticles(true);
  };

  const getTimeAgo = (dateString: string) => {
    if (!dateString) return t("recently");
    return moment(dateString).fromNow();
  };

  const getMainCategory = (categories: string[]) => {
    if (!categories || categories.length === 0) return t("news");
    return categories[0].charAt(0).toUpperCase() + categories[0].slice(1);
  };

  useFocusEffect(
    useCallback(() => {
      loadSavedArticles();
    }, [])
  );

  const handleOpenArticle = async (item: SavedArticle) => {
    try {
      const loggedIn = await hasAccount();
      if (!loggedIn) {
        Alert.alert(
          t("signInRequired"),
          t("signInRequiredMessage"),
          [
            { text: t("notNow"), style: "cancel" },
            {
              text: t("createAccount"),
              onPress: () => {
                try {
                  router.push("/settings/create-account" as any);
                } catch {
                  router.push("/settings/account" as any);
                }
              }
            }
          ]
        );
        return;
      }

      router.push({
        pathname: "/article",
        params: { article: JSON.stringify(item) }
      } as any);
    } catch (error) {
      console.error("Error checking account before opening saved article:", error);
    }
  };

  const renderSavedCard = ({ item }: { item: SavedArticle }) => {
    return (
      <TouchableOpacity
        activeOpacity={0.8}
      onPress={() => handleOpenArticle(item)}
        style={{
          backgroundColor: colors.card,
          borderRadius: 20,
          marginHorizontal: 16,
          marginBottom: 16,
          overflow: "hidden",
          borderWidth: 1,
          borderColor: colors.border,
          shadowColor: "#000",
          shadowOpacity: 0.1,
          shadowRadius: 8,
          shadowOffset: { width: 0, height: 4 },
          elevation: 3
        }}
      >
        <View style={{ flexDirection: "row", padding: 16 }}>
          <View style={{ marginRight: 12 }}>
            <Image
              source={{ uri: item.image_url }}
              style={{
                width: 100,
                height: 100,
                borderRadius: 16,
                backgroundColor: colors.screen
              }}
              resizeMode="cover"
            />
          </View>

          <View style={{ flex: 1 }}>
            <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 8, flexWrap: "wrap" }}>
              <View
                style={{
                  backgroundColor: colors.primary,
                  paddingHorizontal: 8,
                  paddingVertical: 4,
                  borderRadius: 8,
                  marginRight: 8
                }}
              >
                <Text
                  style={{
                    color: "#FFFFFF",
                    fontSize: getFontSize("xs"),
                    fontWeight: "700",
                    textTransform: "uppercase",
                    letterSpacing: 0.5
                  }}
                >
                  {getMainCategory(item.category)}
                </Text>
              </View>

              <View style={{ flexDirection: "row", alignItems: "center", marginLeft: "auto" }}>
                <View
                  style={{
                    width: 4,
                    height: 4,
                    borderRadius: 2,
                    backgroundColor: colors.muted,
                    marginRight: 6
                  }}
                />
                <Text
                  style={{
                    color: colors.muted,
                    fontSize: getFontSize("xs"),
                    fontWeight: "500"
                  }}
                >
                  {getTimeAgo(item.publishedAt)}
                </Text>
              </View>
            </View>

            <Text
              style={{
                color: colors.text,
                fontSize: getFontSize("md"),
                fontWeight: "700",
                lineHeight: 20,
                marginBottom: 6
              }}
              numberOfLines={3}
            >
              {item.title}
            </Text>

            {item.description && (
              <Text
                style={{
                  color: colors.muted,
                  fontSize: getFontSize("sm"),
                  lineHeight: 18,
                  marginBottom: 8
                }}
                numberOfLines={2}
              >
                {item.description}
              </Text>
            )}

            <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginTop: "auto" }}>
              <Text
                style={{
                  color: colors.muted,
                  fontSize: getFontSize("xs"),
                  fontWeight: "500"
                }}
              >
                {item.source_name || t("savedArticle")}
              </Text>

              <TouchableOpacity
                onPress={() => handleRemoveArticle(item.article_id)}
                style={{
                  padding: 6,
                  borderRadius: 8,
                  backgroundColor: isDark ? "rgba(255, 102, 0, 0.15)" : "rgba(255, 102, 0, 0.1)"
                }}
                activeOpacity={0.7}
              >
                <Ionicons name="bookmark" size={18} color={colors.primary} />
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

        <View
          style={{
            paddingHorizontal: 16,
            paddingVertical: 18,
            backgroundColor: colors.card,
            shadowColor: "#000",
            shadowOffset: { width: 0, height: 3 },
            shadowOpacity: 0.05,
            shadowRadius: 6,
            elevation: 2
          }}
        >
          <View style={{ flexDirection: "row", alignItems: "center" }}>
            <View
              style={{
                width: 4,
                height: 32,
                backgroundColor: colors.primary,
                borderRadius: 4,
                marginRight: 12
              }}
            />
            <Text style={{ color: colors.text, fontSize: getFontSize("xl"), fontWeight: "700" }}>
              {t("savedArticles")}
            </Text>
          </View>
        </View>

        <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
          <Text style={{ color: colors.muted, fontSize: getFontSize("md") }}>{t("loadingSavedArticles")}</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.screen }}>
      <StatusBar barStyle={isDark ? "light-content" : "dark-content"} />

      <View
        style={{
          paddingHorizontal: 16,
          paddingVertical: 18,
          backgroundColor: colors.card,
          shadowColor: "#000",
          shadowOffset: { width: 0, height: 3 },
          shadowOpacity: 0.05,
          shadowRadius: 6,
          elevation: 2,
          borderBottomWidth: 1,
          borderBottomColor: colors.border
        }}
      >
        <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
          <View style={{ flexDirection: "row", alignItems: "center", flex: 1 }}>
            <View
              style={{
                width: 4,
                height: 32,
                backgroundColor: colors.primary,
                borderRadius: 4,
                marginRight: 12
              }}
            />
            <Text style={{ color: colors.text, fontSize: getFontSize("xl"), fontWeight: "700" }}>
              {t("savedArticles")}
            </Text>
          </View>
          {savedArticles.length > 0 && (
            <View
              style={{
                backgroundColor: colors.primary,
                paddingHorizontal: 12,
                paddingVertical: 6,
                borderRadius: 16
              }}
            >
              <Text style={{ color: "#FFFFFF", fontSize: getFontSize("sm"), fontWeight: "700" }}>
                {savedArticles.length}
              </Text>
            </View>
          )}
        </View>
      </View>

      <FlatList
        data={savedArticles}
        renderItem={renderSavedCard}
        keyExtractor={(item) => item.article_id}
        contentContainerStyle={{
          paddingTop: 16,
          paddingBottom: 100
        }}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
        ListEmptyComponent={() => (
          <View
            style={{
              flex: 1,
              justifyContent: "center",
              alignItems: "center",
              paddingHorizontal: 32,
              paddingVertical: 80
            }}
          >
            <View
              style={{
                width: 120,
                height: 120,
                borderRadius: 60,
                backgroundColor: isDark ? "rgba(255, 102, 0, 0.15)" : "rgba(255, 102, 0, 0.08)",
                alignItems: "center",
                justifyContent: "center",
                marginBottom: 24
              }}
            >
              <Ionicons name="bookmarks-outline" size={64} color={colors.primary} />
            </View>
            <Text
              style={{
                color: colors.text,
                fontSize: getFontSize("lg"),
                fontWeight: "700",
                marginBottom: 8,
                textAlign: "center"
              }}
            >
              {t("noSavedArticles")}
            </Text>
            <Text
              style={{
                color: colors.muted,
                fontSize: getFontSize("sm"),
                textAlign: "center",
                marginBottom: 4,
                lineHeight: 20
              }}
            >
              {t("savedArticlesSubtitle")}
            </Text>
            <Text
              style={{
                color: colors.muted,
                fontSize: getFontSize("xs"),
                textAlign: "center",
                marginTop: 8
              }}
            >
              {t("savedArticlesTip")}
            </Text>
          </View>
        )}
      />
    </SafeAreaView>
  );
}
