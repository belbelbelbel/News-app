import SearchBar from "@/components/SearchBar";
import { newsCategoryList } from "@/constants/contents";
import { useLanguage } from "@/contexts/LanguageContext";
import { useTheme } from "@/contexts/ThemeContext";
import { hasAccount } from "@/utils/userStorage";
import { Ionicons } from "@expo/vector-icons";
import axios from "axios";
import { useFocusEffect, useRouter } from "expo-router";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Alert,
  Animated,
  FlatList,
  Image,
  Linking,
  RefreshControl,
  ScrollView,
  StatusBar,
  Text,
  TouchableOpacity,
  TouchableWithoutFeedback,
  useWindowDimensions,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import CategoryTabs from "./CategoryTabs";
import NewsCard from "./NewsCard";
import PopularCard from "./PopularCard";

interface NewsItem {
  title: string;
  image_url: string;
  publishedAt: string;
  category: string[];
  article_id?: string;
  description?: string;
}

interface Category {
  id: number;
  title: string;
  slug: string;
  selected: boolean;
}

type IoniconName = keyof typeof Ionicons.glyphMap;
type ShowMenuItem = {
  label: string;
  icon: IoniconName;
  color: string;
};
type QuickMenuItem = {
  icon: IoniconName;
  label: string;
  onPress?: () => void;
  highlight?: boolean;
};

const brandLogo = require("@/assets/images/vop.png");
const quickFilters = ["#HotTopics", "#CrimeWatch", "#Beyond100Days"];

export default function NewsFeedScreen() {
  const router = useRouter();
  const { t } = useLanguage();
  const { colors, isDark, getFontSize } = useTheme();
  const { width } = useWindowDimensions();
  const scrollX = useRef(new Animated.Value(0)).current;
  const menuProgress = useRef(new Animated.Value(0)).current;
  const [menuVisible, setMenuVisible] = useState(false);

  const [allNews, setAllNews] = useState<NewsItem[]>([]);
  const [popularNews, setPopularNews] = useState<NewsItem[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [activeCategory, setActiveCategory] = useState("All");
  const [filteredNews, setFilteredNews] = useState<NewsItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [unreadCount, setUnreadCount] = useState(0);

  const initializeCategories = useCallback(() => {
    const defaults = newsCategoryList.map((c) => ({ ...c }));
    if (defaults.length > 0) defaults[0].selected = true;
    setCategories(defaults as Category[]);
  }, []);

  const loadUnreadCount = async () => {
    try {
      const { getUnreadCount } = await import("@/utils/notificationsStorage");
      const count = await getUnreadCount();
      setUnreadCount(count);
    } catch (error) {
      console.error("Error loading unread count:", error);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadUnreadCount();
    }, [])
  );

  const filterNewsByCategory = useCallback(
    (category: string) => {
      const dataToFilter = allNews;
      if (category === "All") {
        setFilteredNews(dataToFilter);
        return;
      }

      const filtered = dataToFilter.filter((item) => {
        if (item.category && Array.isArray(item.category)) {
          return item.category.some((cat) =>
            cat.toLowerCase().includes(category.toLowerCase())
          );
        }
        return false;
      });

      setFilteredNews(filtered);
    },
    [allNews]
  );

  const fetchNews = useCallback(async (isRefresh = false) => {
    try {
      if (!isRefresh) setLoading(true);

      await new Promise((resolve) => setTimeout(resolve, 2000));

      try {
        const API_KEY = process.env.EXPO_PUBLIC_API_KEY;
        console.log(API_KEY);

        if (API_KEY) {
          const URL = `https://newsdata.io/api/1/latest?apikey=${API_KEY}&language=en&country=us&image=1&removeduplicate=1&size=10`;
          console.log("Fetching from URL:", URL);

          const response = await axios.get(URL);

          if (response.data.status === "success" && response.data.results) {
            const newsData = response.data.results
              .filter(
                (item: any) => item.image_url && item.title && item.pubDate
              )
              .map((item: any) => ({
                title: item.title,
                image_url: item.image_url,
                publishedAt: item.pubDate,
                category: item.category || [],
                article_id: item.article_id,
                description: item.description || item.content,
              }));

            console.log("Real API data loaded:", newsData.length, "articles");
            setAllNews(newsData);
            setPopularNews(newsData.slice(0, 5));
            return;
          }
        }
      } catch (apiError) {
        console.log("API failed, using mock data:", apiError);
      }

      const now = new Date();
      const mockNews: NewsItem[] = [
        {
          title: "Breaking: Tech Giant Announces Revolutionary AI Breakthrough",
          image_url:
            "https://images.unsplash.com/photo-1677442136019-21780ecad995?w=800&h=600&fit=crop",
          publishedAt: new Date(
            now.getTime() - 2 * 60 * 60 * 1000
          ).toISOString(),
          category: ["technology"],
          article_id: "mock-1",
          description:
            "Major technology company reveals groundbreaking artificial intelligence advancement that could revolutionize the industry.",
        },
        {
          title: "Global Climate Summit Reaches Historic Agreement",
          image_url:
            "https://images.unsplash.com/photo-1569163139394-de4e4f43e4e5?w=800&h=600&fit=crop",
          publishedAt: new Date(
            now.getTime() - 4 * 60 * 60 * 1000
          ).toISOString(),
          category: ["world"],
          article_id: "mock-2",
          description:
            "World leaders unite on unprecedented climate action plan with ambitious targets for carbon reduction.",
        },
        {
          title: "Stock Markets Surge Following Economic Report",
          image_url:
            "https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?w=800&h=600&fit=crop",
          publishedAt: new Date(
            now.getTime() - 6 * 60 * 60 * 1000
          ).toISOString(),
          category: ["business"],
          article_id: "mock-3",
          description:
            "Financial markets respond positively to latest economic indicators showing strong growth trajectory.",
        },
        {
          title: "Olympic Champion Sets New World Record",
          image_url:
            "https://images.unsplash.com/photo-1551698618-1dfe5d97d256?w=800&h=600&fit=crop",
          publishedAt: new Date(
            now.getTime() - 8 * 60 * 60 * 1000
          ).toISOString(),
          category: ["sports"],
          article_id: "mock-4",
          description:
            "Athlete breaks long-standing record in dramatic competition, inspiring millions worldwide.",
        },
        {
          title: "Scientists Discover Potential Cancer Treatment",
          image_url:
            "https://images.unsplash.com/photo-1559757148-5c350d0d3c56?w=800&h=600&fit=crop",
          publishedAt: new Date(
            now.getTime() - 12 * 60 * 60 * 1000
          ).toISOString(),
          category: ["health"],
          article_id: "mock-5",
          description:
            "Medical breakthrough offers new hope for cancer patients worldwide with innovative treatment approach.",
        },
        {
          title: "Entertainment Industry Embraces New Streaming Technology",
          image_url:
            "https://images.unsplash.com/photo-1489599162236-519a0f43e1c8?w=800&h=600&fit=crop",
          publishedAt: new Date(
            now.getTime() - 1 * 24 * 60 * 60 * 1000
          ).toISOString(),
          category: ["entertainment"],
          article_id: "mock-6",
          description:
            "Major studios adopt revolutionary streaming platform technology, changing the viewing experience.",
        },
        {
          title: "Political Leaders Address National Security Concerns",
          image_url:
            "https://images.unsplash.com/photo-1529107386315-e1a2ed48a620?w=800&h=600&fit=crop",
          publishedAt: new Date(
            now.getTime() - 18 * 60 * 60 * 1000
          ).toISOString(),
          category: ["politics"],
          article_id: "mock-7",
          description:
            "Government officials outline comprehensive security strategy addressing current global challenges.",
        },
        {
          title: "Space Mission Returns with Groundbreaking Discoveries",
          image_url:
            "https://images.unsplash.com/photo-1517976487492-5750f3195933?w=800&h=600&fit=crop",
          publishedAt: new Date(
            now.getTime() - 20 * 60 * 60 * 1000
          ).toISOString(),
          category: ["science"],
          article_id: "mock-8",
          description:
            "Astronauts bring back unprecedented scientific data from space station, advancing our understanding of space.",
        },
      ];

      setAllNews(mockNews);
      setPopularNews(mockNews.slice(0, 5));
    } catch (error) {
      console.error("Error fetching news:", error);
    } finally {
      setLoading(false);
      if (isRefresh) setRefreshing(false);
    }
  }, []);

  const handleCategoryPress = useCallback((category: string) => {
    setActiveCategory(category);
  }, []);

  const handleBookmarkToggle = useCallback(
    (articleId: string, saved: boolean) => {
      console.log(
        `Article ${articleId} ${saved ? "bookmarked" : "unbookmarked"}`
      );
    },
    []
  );

  const navigateToCategoryPage = useCallback(
    (category: string) => {
      router.push({
        pathname: "/category",
        params: { category, newsData: JSON.stringify(allNews) },
      });
    },
    [allNews, router]
  );

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    fetchNews(true);
  }, [fetchNews]);

  const handleSearch = useCallback(() => {
    const query = searchQuery.trim();
    if (!query) {
      router.push("/search" as never);
      return;
    }

    router.push({
      pathname: "/results",
      params: {
        query,
        categories: JSON.stringify(
          activeCategory === "All" ? [] : [activeCategory.toLowerCase()]
        ),
        countries: JSON.stringify([]),
      },
    });
  }, [activeCategory, router, searchQuery]);

  useEffect(() => {
    console.log("NewsFeedScreen: Initializing...");
    initializeCategories();
    fetchNews();
  }, [initializeCategories, fetchNews]);

  useEffect(() => {
    filterNewsByCategory(activeCategory);
  }, [activeCategory, allNews, filterNewsByCategory]);

  useEffect(() => {
    console.log("States:", {
      loading,
      allNewsLength: allNews.length,
      popularNewsLength: popularNews.length,
      filteredNewsLength: filteredNews.length,
      activeCategory,
    });
  }, [loading, allNews, popularNews, filteredNews, activeCategory]);

  const renderPopularCarousel = useCallback(
    () => (
      <View className="mb-6">
        <View className="flex-row items-center justify-between mb-4 px-4">
          <Text
            className="text-xl font-bold"
            style={{ color: colors.text, fontSize: getFontSize("lg") }}
          >
            {t("popularNow")}
          </Text>
          <TouchableOpacity onPress={() => navigateToCategoryPage("Popular")}>
            <Ionicons name="arrow-forward" size={20} color={colors.muted} />
          </TouchableOpacity>
        </View>

        <Animated.FlatList
          data={popularNews}
          renderItem={({ item }) => (
            <PopularCard
              item={item}
              onPress={() => console.log("Navigate to article:", item.title)}
              onBookmarkToggle={handleBookmarkToggle}
            />
          )}
          keyExtractor={(item, index) => item.article_id || `popular-${index}`}
          horizontal
          showsHorizontalScrollIndicator={false}
          snapToInterval={width * 0.85 + 16}
          decelerationRate="fast"
          bounces={false}
          contentContainerStyle={{
            paddingHorizontal: 8,
          }}
          onScroll={Animated.event(
            [{ nativeEvent: { contentOffset: { x: scrollX } } }],
            { useNativeDriver: false }
          )}
          scrollEventThrottle={16}
        />

        <View className="flex-row justify-center mt-4">
          {popularNews.map((_, index) => {
            const inputRange = [
              (index - 1) * (width * 0.85 + 16),
              index * (width * 0.85 + 16),
              (index + 1) * (width * 0.85 + 16),
            ];

            const dotWidth = scrollX.interpolate({
              inputRange,
              outputRange: [8, 20, 8],
              extrapolate: "clamp",
            });

            const opacity = scrollX.interpolate({
              inputRange,
              outputRange: [0.3, 1, 0.3],
              extrapolate: "clamp",
            });

            return (
              <Animated.View
                key={index}
                style={{
                  width: dotWidth,
                  height: 8,
                  borderRadius: 4,
                  backgroundColor: colors.text,
                  marginHorizontal: 3,
                  opacity,
                }}
              />
            );
          })}
        </View>
      </View>
    ),
    [
      colors.muted,
      colors.text,
      getFontSize,
      handleBookmarkToggle,
      navigateToCategoryPage,
      popularNews,
      scrollX,
      t,
      width,
    ]
  );

  const flatListData = useMemo(
    () => [
      { type: "header" as const },
      { type: "search" as const },
      { type: "popular" as const },
      { type: "categoryTabs" as const },
      ...filteredNews
        .slice(0, 10)
        .map((item) => ({ type: "news" as const, data: item })),
    ],
    [filteredNews]
  );

  const quickMenuItems = useMemo<QuickMenuItem[]>(
    () => [
      {
        icon: "radio-outline",
        label: "Live",
        onPress: () => router.push("/live" as never),
        highlight: true,
      },
      {
        icon: "mail-outline",
        label: "Contact Us",
        onPress: () => Linking.openURL("mailto:voiceofthepeople.ng@gmail.com"),
      },
      {
        icon: "link-outline",
        label: "Our Website",
        onPress: () => Linking.openURL("https://voiceofthepeople.ng"),
      },
      {
        icon: "logo-facebook",
        label: "Facebook Page",
        onPress: () =>
          Linking.openURL(
            "https://www.facebook.com/share/1FmGTzbKLi/?mibextid=wwXIfr"
          ),
      },
      {
        icon: "logo-youtube",
        label: "Youtube Channel",
        onPress: () => Linking.openURL("https://www.youtube.com/@VOPTVLIVE"),
      },
      {
        icon: "logo-twitter",
        label: "Twitter",
        onPress: () => Linking.openURL("https://x.com/vop903fm"),
      },
      {
        icon: "logo-instagram",
        label: "Instagram",
        onPress: () =>
          Linking.openURL(
            "https://www.instagram.com/voptv_live?igsh=bmZ6dWxhbm1vYnc4"
          ),
      },
    ],
    [router]
  );

  const menuWidth = width * 0.65;
  const menuTranslateX = menuProgress.interpolate({
    inputRange: [0, 1],
    outputRange: [-menuWidth, 0],
  });
  const overlayOpacity = menuProgress.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 0.45],
  });

  const openMenu = useCallback(() => {
    setMenuVisible(true);
    Animated.timing(menuProgress, {
      toValue: 1,
      duration: 250,
      useNativeDriver: true,
    }).start();
  }, [menuProgress]);

  const closeMenu = useCallback(() => {
    Animated.timing(menuProgress, {
      toValue: 0,
      duration: 250,
      useNativeDriver: true,
    }).start(() => setMenuVisible(false));
  }, [menuProgress]);

  const requireAccountForArticle = useCallback(
    async (article: any) => {
      try {
        const loggedIn = await hasAccount();
        if (!loggedIn) {
          Alert.alert(
            "Sign in required",
            "You need an account to read full articles.",
            [
              { text: "Not now", style: "cancel" },
              {
                text: "Create account",
                onPress: () => {
                  try {
                    router.push("/settings/create-account" as never);
                  } catch {
                    router.push("/settings/account" as never);
                  }
                },
              },
            ]
          );
          return;
        }

        router.push({
          pathname: "/article",
          params: { article: JSON.stringify(article) },
        } as never);
      } catch (error) {
        console.error("Error checking account before opening article:", error);
      }
    },
    [router]
  );

  const renderFlatListItem = useCallback(
    ({ item }: { item: (typeof flatListData)[number] }) => {
      switch (item.type) {
        case "header":
          return (
            <View
              className="flex-row items-center justify-between px-4 py-4"
              style={{
                backgroundColor: colors.card,
                borderBottomWidth: 1,
                borderColor: colors.border,
              }}
            >
              <View className="flex-row items-center">
                <TouchableOpacity
                  onPress={openMenu}
                  style={{
                    width: 40,
                    height: 40,
                    borderRadius: 12,
                    backgroundColor: colors.screen,
                    alignItems: "center",
                    justifyContent: "center",
                    marginRight: 12,
                  }}
                >
                  <Ionicons name="menu" size={22} color={colors.text} />
                </TouchableOpacity>
                <Image
                  source={brandLogo}
                  style={{ width: 130, height: 45, resizeMode: "contain" }}
                />
              </View>
              <View className="flex-row items-center">
                <TouchableOpacity
                  onPress={() => router.push("/live" as never)}
                  style={{
                    backgroundColor: "#e2002e",
                    paddingHorizontal: 14,
                    paddingVertical: 8,
                    borderRadius: 20,
                    marginRight: 12,
                  }}
                  activeOpacity={0.9}
                >
                  <Text style={{ color: "#fff", fontWeight: "700" }}>
                    • LIVE
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => router.push("/search" as never)}
                  style={{ marginRight: 12 }}
                >
                  <Ionicons name="search" size={22} color={colors.text} />
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => router.push("/notifications" as never)}
                  style={{ position: "relative" }}
                >
                  <Ionicons
                    name="notifications-outline"
                    size={22}
                    color={colors.text}
                  />
                  {unreadCount > 0 && (
                    <View
                      style={{
                        position: "absolute",
                        top: -4,
                        right: -4,
                        backgroundColor: colors.primary,
                        borderRadius: 8,
                        width: 16,
                        height: 16,
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      <Text
                        style={{
                          color: "#fff",
                          fontSize: 9,
                          fontWeight: "700",
                        }}
                      >
                        {unreadCount > 9 ? "9+" : unreadCount}
                      </Text>
                    </View>
                  )}
                </TouchableOpacity>
              </View>
            </View>
          );

        case "search":
          return (
            <View
              className="px-4 py-6 border-b"
              style={{
                backgroundColor: colors.screen,
                borderColor: colors.border,
              }}
            >
              <SearchBar
                value={searchQuery}
                placeholder="Search for news"
                onChangeText={setSearchQuery}
                onSubmit={handleSearch}
                containerStyle={{ backgroundColor: colors.card }}
              />
              <View className="flex-row mt-4">
                {quickFilters.map((tag) => (
                  <TouchableOpacity
                    key={tag}
                    style={{
                      backgroundColor: colors.card,
                      borderColor: colors.border,
                      borderWidth: 1,
                      borderRadius: 20,
                      paddingHorizontal: 12,
                      paddingVertical: 6,
                      marginRight: 10,
                    }}
                    onPress={() => {
                      setSearchQuery(tag.replace("#", ""));
                      router.push({
                        pathname: "/results",
                        params: {
                          query: tag.replace("#", ""),
                          categories: JSON.stringify([]),
                          countries: JSON.stringify([]),
                        },
                      });
                    }}
                  >
                    <Text
                      style={{
                        color: colors.text,
                        fontSize: getFontSize("sm"),
                        fontWeight: "600",
                      }}
                    >
                      {tag}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          );

        case "popular":
          return <View className="py-6">{renderPopularCarousel()}</View>;

        case "categoryTabs":
          return (
            <View>
              <View className="flex-row items-center justify-between mb-4 px-4">
                <Text
                  className="text-xl font-bold"
                  style={{ color: colors.text, fontSize: getFontSize("lg") }}
                >
                  {t("categoryNews")}
                </Text>
                <TouchableOpacity
                  onPress={() => navigateToCategoryPage(activeCategory)}
                >
                  <Ionicons
                    name="arrow-forward"
                    size={18}
                    color={colors.muted}
                  />
                </TouchableOpacity>
              </View>
              <CategoryTabs
                categories={categories}
                activeCategory={activeCategory}
                onCategoryPress={handleCategoryPress}
              />
            </View>
          );

        case "news":
          return (
            <NewsCard
              item={item.data}
              onPress={() => {
                requireAccountForArticle(item.data);
              }}
              onBookmarkToggle={handleBookmarkToggle}
            />
          );

        default:
          return null;
      }
    },
    [
      activeCategory,
      categories,
      colors.border,
      colors.card,
      colors.primary,
      colors.screen,
      colors.muted,
      colors.text,
      getFontSize,
      handleBookmarkToggle,
      openMenu,
      handleCategoryPress,
      navigateToCategoryPage,
      renderPopularCarousel,
      router,
      requireAccountForArticle,
      handleSearch,
      searchQuery,
      t,
      unreadCount,
    ]
  );

  if (loading && !refreshing) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: colors.screen }}>
        <StatusBar barStyle={isDark ? "light-content" : "dark-content"} />
        <View className="flex-1 justify-center items-center">
          <Text style={{ color: colors.muted, fontSize: getFontSize("md") }}>
            {t("loadingNews")}
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.screen }}>
      <StatusBar barStyle={isDark ? "light-content" : "dark-content"} />

      <FlatList
        style={{ backgroundColor: colors.screen }}
        data={flatListData}
        renderItem={renderFlatListItem}
        keyExtractor={(item, index) => `${item.type}-${index}`}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        showsVerticalScrollIndicator={false}
        stickyHeaderIndices={[0]}
        contentContainerStyle={{
          paddingBottom: 100,
        }}
        ListEmptyComponent={() => (
          <View className="flex-1 justify-center items-center py-12">
            <Ionicons name="newspaper-outline" size={48} color={colors.muted} />
            <Text
              className="text-center mt-4"
              style={{ color: colors.muted, fontSize: getFontSize("md") }}
            >
              {t("noNews")}
            </Text>
          </View>
        )}
      />

      {menuVisible && (
        <>
          <TouchableWithoutFeedback onPress={closeMenu}>
            <Animated.View
              style={{
                position: "absolute",
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                backgroundColor: "rgba(0,0,0,0.5)",
                opacity: overlayOpacity,
              }}
            />
          </TouchableWithoutFeedback>

          <Animated.View
            style={{
              position: "absolute",
              top: 0,
              bottom: 0,
              left: 0,
              width: menuWidth,
              backgroundColor: colors.card,
              borderTopRightRadius: 32,
              borderBottomRightRadius: 32,
              paddingTop: 48,
              transform: [{ translateX: menuTranslateX }],
              shadowColor: "#000",
              shadowOpacity: 0.2,
              shadowRadius: 16,
              shadowOffset: { width: 4, height: 0 },
              elevation: 12,
            }}
          >
            <TouchableOpacity
              onPress={closeMenu}
              style={{
                position: "absolute",
                top: 48,
                right: 20,
                width: 36,
                height: 36,
                borderRadius: 18,
                backgroundColor: colors.screen,
                alignItems: "center",
                justifyContent: "center",
                shadowColor: "#000000",
                shadowOpacity: 0.12,
                shadowRadius: 6,
                shadowOffset: { width: 0, height: 2 },
                elevation: 3,
                zIndex: 2,
              }}
              activeOpacity={0.85}
            >
              <Ionicons name="close" size={18} color={colors.text} />
            </TouchableOpacity>

            <ScrollView
              showsVerticalScrollIndicator={false}
              contentContainerStyle={{ paddingTop: 20, paddingBottom: 40 }}
            >
              <View style={{ paddingHorizontal: 20, marginBottom: 24 }}>
                <Image
                  source={brandLogo}
                  style={{
                    width: 140,
                    height: 40,
                    resizeMode: "contain",
                    marginBottom: 6,
                  }}
                />
                <Text
                  style={{ color: colors.muted, fontSize: getFontSize("sm") }}
                >
                  App Version: 1.0.0
                </Text>
              </View>

              <View style={{ paddingHorizontal: 20 }}>
                {quickMenuItems.map((item) => (
                  <TouchableOpacity
                    key={item.label}
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      paddingVertical: 12,
                      borderBottomWidth: 0.5,
                      borderColor: colors.border,
                    }}
                    activeOpacity={0.8}
                    onPress={() => {
                      item.onPress?.();
                      closeMenu();
                    }}
                  >
                    <View
                      style={{
                        width: 32,
                        height: 32,
                        borderRadius: 16,
                        backgroundColor: item.highlight
                          ? colors.primary
                          : colors.screen,
                        alignItems: "center",
                        justifyContent: "center",
                        marginRight: 12,
                      }}
                    >
                      <Ionicons
                        name={item.icon as any}
                        size={16}
                        color={item.highlight ? "#fff" : colors.text}
                      />
                    </View>
                    <Text
                      style={{
                        color: colors.text,
                        fontSize: getFontSize("md"),
                        fontWeight: "500",
                      }}
                    >
                      {item.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </ScrollView>
          </Animated.View>
        </>
      )}
    </SafeAreaView>
  );
}
