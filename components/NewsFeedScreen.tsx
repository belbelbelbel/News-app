import { Ionicons } from "@expo/vector-icons";
import axios from "axios";
import { useRouter } from "expo-router";
import { useEffect, useRef, useState } from "react";
import {
  Animated,
  FlatList,
  RefreshControl,
  StatusBar,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  useWindowDimensions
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

export default function NewsFeedScreen() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const scrollX = useRef(new Animated.Value(0)).current;

  // State management
  const [allNews, setAllNews] = useState<NewsItem[]>([]);
  const [popularNews, setPopularNews] = useState<NewsItem[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [activeCategory, setActiveCategory] = useState("All");
  const [filteredNews, setFilteredNews] = useState<NewsItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  // Initialize categories from constants
  const initializeCategories = () => {
    const defaultCategories: Category[] = [
      { id: 1, title: "All", slug: "", selected: true },
      { id: 2, title: "Politics", slug: "politics", selected: false },
      { id: 3, title: "Science", slug: "science", selected: false },
      { id: 4, title: "Entertainment", slug: "entertainment", selected: false },
      { id: 5, title: "Technology", slug: "technology", selected: false },
      { id: 6, title: "Sports", slug: "sports", selected: false },
      { id: 7, title: "Health", slug: "health", selected: false },
      { id: 8, title: "Business", slug: "business", selected: false },
      { id: 9, title: "World", slug: "world", selected: false },
    ];
    setCategories(defaultCategories);
  };

  // Fetch news data from API
  const fetchNews = async (isRefresh = false) => {
    try {
      if (!isRefresh) setLoading(true);

      // Add longer delay to show mock data properly
      await new Promise(resolve => setTimeout(resolve, 2000));

      // Try API first, fallback to mock data
      try {
        const API_KEY = process.env.EXPO_PUBLIC_API_KEY;
        console.log(API_KEY)

        if (API_KEY) {
          const URL = `https://newsdata.io/api/1/latest?apikey=${API_KEY}&language=en&country=us&image=1&removeduplicate=1&size=10`;
          console.log("Fetching from URL:", URL);

          const response = await axios.get(URL);

          if (response.data.status === "success" && response.data.results) {
            const newsData = response.data.results.filter(
              (item: any) => item.image_url && item.title && item.pubDate
            ).map((item: any) => ({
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
            filterNewsByCategory(activeCategory, newsData);
            return;
          }
        }

      } catch (apiError) {
        console.log("API failed, using mock data:", apiError);
      }

      // Fallback to mock data with proper format
      const now = new Date();
      const mockNews: NewsItem[] = [
        {
          title: "Breaking: Tech Giant Announces Revolutionary AI Breakthrough",
          image_url: "https://images.unsplash.com/photo-1677442136019-21780ecad995?w=800&h=600&fit=crop",
          publishedAt: new Date(now.getTime() - 2 * 60 * 60 * 1000).toISOString(),
          category: ["technology"],
          article_id: "mock-1",
          description: "Major technology company reveals groundbreaking artificial intelligence advancement that could revolutionize the industry."
        },
        {
          title: "Global Climate Summit Reaches Historic Agreement",
          image_url: "https://images.unsplash.com/photo-1569163139394-de4e4f43e4e5?w=800&h=600&fit=crop",
          publishedAt: new Date(now.getTime() - 4 * 60 * 60 * 1000).toISOString(),
          category: ["world"],
          article_id: "mock-2",
          description: "World leaders unite on unprecedented climate action plan with ambitious targets for carbon reduction."
        },
        {
          title: "Stock Markets Surge Following Economic Report",
          image_url: "https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?w=800&h=600&fit=crop",
          publishedAt: new Date(now.getTime() - 6 * 60 * 60 * 1000).toISOString(),
          category: ["business"],
          article_id: "mock-3",
          description: "Financial markets respond positively to latest economic indicators showing strong growth trajectory."
        },
        {
          title: "Olympic Champion Sets New World Record",
          image_url: "https://images.unsplash.com/photo-1551698618-1dfe5d97d256?w=800&h=600&fit=crop",
          publishedAt: new Date(now.getTime() - 8 * 60 * 60 * 1000).toISOString(),
          category: ["sports"],
          article_id: "mock-4",
          description: "Athlete breaks long-standing record in dramatic competition, inspiring millions worldwide."
        },
        {
          title: "Scientists Discover Potential Cancer Treatment",
          image_url: "https://images.unsplash.com/photo-1559757148-5c350d0d3c56?w=800&h=600&fit=crop",
          publishedAt: new Date(now.getTime() - 12 * 60 * 60 * 1000).toISOString(),
          category: ["health"],
          article_id: "mock-5",
          description: "Medical breakthrough offers new hope for cancer patients worldwide with innovative treatment approach."
        },
        {
          title: "Entertainment Industry Embraces New Streaming Technology",
          image_url: "https://images.unsplash.com/photo-1489599162236-519a0f43e1c8?w=800&h=600&fit=crop",
          publishedAt: new Date(now.getTime() - 1 * 24 * 60 * 60 * 1000).toISOString(),
          category: ["entertainment"],
          article_id: "mock-6",
          description: "Major studios adopt revolutionary streaming platform technology, changing the viewing experience."
        },
        {
          title: "Political Leaders Address National Security Concerns",
          image_url: "https://images.unsplash.com/photo-1529107386315-e1a2ed48a620?w=800&h=600&fit=crop",
          publishedAt: new Date(now.getTime() - 18 * 60 * 60 * 1000).toISOString(),
          category: ["politics"],
          article_id: "mock-7",
          description: "Government officials outline comprehensive security strategy addressing current global challenges."
        },
        {
          title: "Space Mission Returns with Groundbreaking Discoveries",
          image_url: "https://images.unsplash.com/photo-1517976487492-5750f3195933?w=800&h=600&fit=crop",
          publishedAt: new Date(now.getTime() - 20 * 60 * 60 * 1000).toISOString(),
          category: ["science"],
          article_id: "mock-8",
          description: "Astronauts bring back unprecedented scientific data from space station, advancing our understanding of space."
        }
      ];

      setAllNews(mockNews);
      setPopularNews(mockNews.slice(0, 5));
      filterNewsByCategory(activeCategory, mockNews);

    } catch (error) {
      console.error("Error fetching news:", error);
    } finally {
      setLoading(false);
      if (isRefresh) setRefreshing(false);
    }
  };

  // Filter news by category
  const filterNewsByCategory = (category: string, newsData?: NewsItem[]) => {
    const dataToFilter = newsData || allNews;

    if (category === "All") {
      setFilteredNews(dataToFilter);
    } else {
      const filtered = dataToFilter.filter((item) => {
        if (item.category && Array.isArray(item.category)) {
          return item.category.some(cat =>
            cat.toLowerCase().includes(category.toLowerCase())
          );
        }
        return false;
      });
      setFilteredNews(filtered);
    }
  };

  // Handle category selection
  const handleCategoryPress = (category: string) => {
    setActiveCategory(category);
    filterNewsByCategory(category);
  };

  // Handle bookmark toggle
  const handleBookmarkToggle = (articleId: string, saved: boolean) => {
    console.log(`Article ${articleId} ${saved ? 'bookmarked' : 'unbookmarked'}`);
    // BookmarkIcon now handles the storage internally
  };

  // Navigate to category page
  const navigateToCategoryPage = (category: string) => {
    router.push({
      pathname: "/category",
      params: { category, newsData: JSON.stringify(allNews) }
    });
  };

  // Handle refresh
  const onRefresh = () => {
    setRefreshing(true);
    fetchNews(true);
  };

  // Search functionality
  const handleSearch = () => {
    if (searchQuery.trim()) {
      const searchResults = allNews.filter((item) =>
        item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (item.description && item.description.toLowerCase().includes(searchQuery.toLowerCase()))
      );
      setFilteredNews(searchResults);
    } else {
      filterNewsByCategory(activeCategory);
    }
  };

  // Initialize on mount
  useEffect(() => {
    console.log("NewsFeedScreen: Initializing...");
    initializeCategories();
    fetchNews();
  }, []);

  // Debug log states
  useEffect(() => {
    console.log("States:", {
      loading,
      allNewsLength: allNews.length,
      popularNewsLength: popularNews.length,
      filteredNewsLength: filteredNews.length,
      activeCategory
    });
  }, [loading, allNews, popularNews, filteredNews, activeCategory]);

  // Render Popular Now carousel
  const renderPopularCarousel = () => (
    <View className="mb-6">
      {/* Header */}
      <View className="flex-row items-center justify-between mb-4 px-4">
        <Text className="text-xl font-bold text-gray-900">Popular Now</Text>
        <TouchableOpacity onPress={() => navigateToCategoryPage("Popular")}>
          {/* <Text className="font-semibold text-gray-500">See All</Text> */}
        </TouchableOpacity>
      </View>

      {/* Carousel */}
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

      {/* Pagination Dots */}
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
                backgroundColor: "#333",
                marginHorizontal: 3,
                opacity,
              }}
            />
          );
        })}
      </View>
    </View>
  );

  // Render category news section
  const renderCategoryNews = () => (
    <View className="flex-1">
      {/* Section Header */}
      <View className="flex-row items-center justify-between mb-4 px-4">
        <Text className="text-xl font-bold text-gray-900">Category News</Text>
        <TouchableOpacity onPress={() => navigateToCategoryPage(activeCategory)}>
          {/* <Text className="font-semibold text-gray-500">See All</Text> */}
        </TouchableOpacity>
      </View>

      {/* Category Tabs */}
      <CategoryTabs
        categories={categories}
        activeCategory={activeCategory}
        onCategoryPress={handleCategoryPress}
      />

      {/* News List */}
      <FlatList
        data={filteredNews.slice(0, 10)} // Show first 10 items
        renderItem={({ item }) => (
          <NewsCard
            item={item}
            onPress={() => console.log("Navigate to article:", item.title)}
            onBookmarkToggle={handleBookmarkToggle}
          />
        )}
        keyExtractor={(item, index) => item.article_id || `news-${index}`}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingTop: 16,
        }}
        ListEmptyComponent={() => (
          <View className="flex-1 justify-center items-center py-12">
            <Ionicons name="newspaper-outline" size={48} color="#ccc" />
            <Text className="text-gray-500 text-center mt-4">
              No news available for {activeCategory}
            </Text>
          </View>
        )}
      />
    </View>
  );

  if (loading && !refreshing) {
    return (
      <SafeAreaView className="flex-1 bg-gray-50">
        <StatusBar barStyle="dark-content" />
        <View className="flex-1 justify-center items-center">
          <Text className="text-gray-500">Loading news...</Text>
        </View>
      </SafeAreaView>
    );
  }
// Data for FlatList combining all sections
const flatListData = [
  { type: 'header' },
  { type: 'search' },
  { type: 'popular' },
  { type: 'categoryTabs' },
  ...filteredNews.slice(0, 10).map(item => ({ type: 'news', data: item }))
];

const renderFlatListItem = ({ item }: { item: any }) => {
  switch (item.type) {
    case 'header':
      return (
        <View className="flex-row items-center justify-between px-4 py-4 bg-white">
          <View className="flex-row items-center">
            <View className="w-1 h-8 bg-red-600 mr-3" />
            <Text className="text-2xl font-bold text-gray-900">NewsFeed</Text>
          </View>
          <TouchableOpacity className="p-2">
            <Ionicons name="notifications-outline" size={24} color="#333" />
          </TouchableOpacity>
        </View>
      );
    
    case 'search':
      return (
        <View className="px-4 py-6 bg-white border-b border-gray-100">
          <Text className="text-2xl font-semibold text-gray-900 mb-4">
            Discover Breaking News
          </Text>
          <View className="flex-row items-center bg-gray-50 rounded-xl px-4 py-3 border border-gray-200">
            <Ionicons name="search" size={20} color="#666" />
            <TextInput
              className="flex-1 ml-3 text-gray-900"
              placeholder="Search breaking news..."
              placeholderTextColor="#999"
              value={searchQuery}
              onChangeText={setSearchQuery}
              onSubmitEditing={handleSearch}
            />
          </View>
        </View>
      );
    
    case 'popular':
      return <View className="py-6">{renderPopularCarousel()}</View>;
    
    case 'categoryTabs':
      return (
        <View>
          <View className="flex-row items-center justify-between mb-4 px-4">
            <Text className="text-xl font-bold text-gray-900">Category News</Text>
            <TouchableOpacity onPress={() => navigateToCategoryPage(activeCategory)}>
              {/* <Text className="font-semibold text-gray-500">See All</Text> */}
            </TouchableOpacity>
          </View>
          <CategoryTabs
            categories={categories}
            activeCategory={activeCategory}
            onCategoryPress={handleCategoryPress}
          />
        </View>
      );
    
    case 'news':
      return (
        <NewsCard
          item={item.data}
          onPress={() => router.push({
            pathname: "/article",
            params: { article: JSON.stringify(item.data) }
          })}
          onBookmarkToggle={handleBookmarkToggle}
        />
      );
    
    default:
      return null;
  }
};

return (
  <SafeAreaView className="flex-1 bg-gray-50">
    <StatusBar barStyle="dark-content" />
    
    <FlatList
      data={flatListData}
      renderItem={renderFlatListItem}
      keyExtractor={(item, index) => `${item.type}-${index}`}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{
        paddingBottom: 100,
      }}
      ListEmptyComponent={() => (
        <View className="flex-1 justify-center items-center py-12">
          <Ionicons name="newspaper-outline" size={48} color="#ccc" />
          <Text className="text-gray-500 text-center mt-4">
            No news available
          </Text>
        </View>
      )}
    />
  </SafeAreaView>
);
}