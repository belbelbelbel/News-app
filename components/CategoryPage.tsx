import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { FlatList, StatusBar, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import NewsCard from "./NewsCard";

interface NewsItem {
  title: string;
  image_url: string;
  publishedAt: string;
  category: string[];
  article_id?: string;
  description?: string;
}

interface CategoryPageProps {
  categoryName?: string;
  newsData?: NewsItem[];
  onBookmarkToggle?: (articleId: string, saved: boolean) => void;
}

export default function CategoryPage({ categoryName, newsData = [], onBookmarkToggle }: CategoryPageProps) {
  const router = useRouter();
  const params = useLocalSearchParams();
  const [filteredNews, setFilteredNews] = useState<NewsItem[]>([]);
  
  const category = categoryName || params.category as string || "All";

  useEffect(() => {
    // Filter news by category
    if (category === "All") {
      setFilteredNews(newsData);
    } else {
      const filtered = newsData.filter((item) => {
        if (item.category && Array.isArray(item.category)) {
          return item.category.some(cat => 
            cat.toLowerCase() === category.toLowerCase()
          );
        }
        return false;
      });
      setFilteredNews(filtered);
    }
  }, [category, newsData]);

  const handleNewsPress = (item: NewsItem) => {
    // Navigate to article details or open web browser
    console.log("Article pressed:", item.title);
  };

  const handleBookmarkToggle = (articleId: string, saved: boolean) => {
    if (onBookmarkToggle) {
      onBookmarkToggle(articleId, saved);
    }
    console.log(`Article ${articleId} ${saved ? 'saved' : 'unsaved'}`);
  };

  const renderHeader = () => (
    <View className="px-4 py-6 bg-white border-b border-gray-100">
      <View className="flex-row items-center justify-between mb-4">
        <TouchableOpacity 
          onPress={() => router.back()}
          className="p-2 -ml-2"
        >
          <Ionicons name="arrow-back" size={24} color="#333" />
        </TouchableOpacity>
        <Text className="text-xl font-bold text-gray-900 flex-1 text-center">
          {category} News
        </Text>
        <View className="w-10" />
      </View>
      <Text className="text-gray-600 text-center">
        {filteredNews.length} articles found
      </Text>
    </View>
  );

  const renderNewsItem = ({ item }: { item: NewsItem }) => (
    <NewsCard
      item={item}
      onPress={() => handleNewsPress(item)}
      onBookmarkToggle={handleBookmarkToggle}
    />
  );

  const renderEmptyState = () => (
    <View className="flex-1 justify-center items-center px-8">
      <Ionicons name="newspaper-outline" size={64} color="#ccc" />
      <Text className="text-gray-500 text-lg font-medium mt-4 text-center">
        No articles found
      </Text>
      <Text className="text-gray-400 text-sm text-center mt-2">
        There are no articles available for the {category} category at the moment.
      </Text>
    </View>
  );

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      <StatusBar barStyle="dark-content" backgroundColor="white" />
      
      {renderHeader()}
      
      <FlatList
        data={filteredNews}
        renderItem={renderNewsItem}
        keyExtractor={(item, index) => item.article_id || `${item.title}-${index}`}
        contentContainerStyle={{
          paddingTop: 16,
          paddingBottom: 100,
        }}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={renderEmptyState}
        refreshing={false}
        onRefresh={() => {
          // Add refresh functionality if needed
          console.log("Refreshing category news...");
        }}
      />
    </SafeAreaView>
  );
}