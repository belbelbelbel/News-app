import { getSavedArticles, removeArticle, SavedArticle } from "@/utils/storage";
import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect } from "expo-router";
import moment from "moment";
import { useCallback, useState } from "react";
import {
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
  const [savedArticles, setSavedArticles] = useState<SavedArticle[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Load saved articles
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

  // Remove saved article
  const handleRemoveArticle = async (articleId: string) => {
    try {
      await removeArticle(articleId);
      setSavedArticles(prev => prev.filter(article => article.article_id !== articleId));
    } catch (error) {
      console.error("Error removing article:", error);
    }
  };

  // Handle refresh
  const onRefresh = () => {
    setRefreshing(true);
    loadSavedArticles(true);
  };

  // Format time
  const getTimeAgo = (dateString: string) => {
    if (!dateString) return "Recently";
    return moment(dateString).fromNow();
  };

  // Get main category
  const getMainCategory = (categories: string[]) => {
    if (!categories || categories.length === 0) return "News";
    return categories[0].charAt(0).toUpperCase() + categories[0].slice(1);
  };

  // Load articles when screen comes into focus
  useFocusEffect(
    useCallback(() => {
      loadSavedArticles();
    }, [])
  );

  // Render saved article card
  const renderSavedCard = ({ item }: { item: SavedArticle }) => {
    return (
      <TouchableOpacity 
        className="bg-white rounded-2xl mx-4 mb-4 shadow-lg shadow-gray-200 overflow-hidden"
        activeOpacity={0.9}
        onPress={() => console.log("Open saved article:", item.link)}
      >
        <View className="flex-row">
          {/* Image */}
          <View className="relative">
            <Image
              source={{ uri: item.image_url }}
              className="w-24 h-24 rounded-l-2xl"
              resizeMode="cover"
            />
          </View>

          {/* Content */}
          <View className="flex-1 p-4">
            {/* Category & Time */}
            <View className="flex-row items-center mb-2">
              <View className="bg-red-100 px-2 py-1 rounded-md">
                <Text className="text-red-600 text-xs font-medium uppercase">
                  {getMainCategory(item.category)}
                </Text>
              </View>
              
              <View className="flex-1" />
              
              <Text className="text-gray-500 text-xs">
                {getTimeAgo(item.publishedAt)}
              </Text>
            </View>

            {/* Title */}
            <Text 
              className="text-gray-900 text-sm font-bold leading-tight mb-1"
              numberOfLines={2}
            >
              {item.title}
            </Text>

            {/* Source */}
            <View className="flex-row items-center justify-between mt-2">
              <Text className="text-gray-500 text-xs font-medium flex-1">
                {item.source_name || "Saved Article"}
              </Text>
              
              {/* Remove button */}
              <TouchableOpacity
                onPress={() => handleRemoveArticle(item.article_id)}
                className="ml-2 p-1"
                activeOpacity={0.7}
              >
                <Ionicons name="bookmark" size={16} color="#DC2626" />
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  // Loading state
  if (loading) {
    return (
      <SafeAreaView className="flex-1 bg-gray-50">
        <StatusBar barStyle="dark-content" />
        
        {/* Header */}
        <View className="px-4 py-4 bg-white shadow-sm">
          <View className="flex-row items-center">
            <View className="w-1 h-8 bg-red-600 mr-3 rounded-full" />
            <Text className="text-2xl font-bold text-gray-900">Saved Articles</Text>
          </View>
        </View>
        
        <View className="flex-1 justify-center items-center">
          <Text className="text-gray-500">Loading saved articles...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      <StatusBar barStyle="dark-content" />
      
      {/* Header */}
      <View className="px-4 py-4 bg-white shadow-sm">
        <View className="flex-row items-center justify-between">
          <View className="flex-row items-center">
            <View className="w-1 h-8 bg-red-600 mr-3 rounded-full" />
            <Text className="text-2xl font-bold text-gray-900">Saved Articles</Text>
          </View>
          <Text className="text-gray-500 text-sm">
            {savedArticles.length} saved
          </Text>
        </View>
      </View>

      {/* Articles List */}
      <FlatList
        data={savedArticles}
        renderItem={renderSavedCard}
        keyExtractor={(item) => item.article_id}
        contentContainerStyle={{
          paddingTop: 16,
          paddingBottom: 100,
        }}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        ListEmptyComponent={() => (
          <View className="flex-1 justify-center items-center px-8 py-20">
            <Ionicons name="bookmarks-outline" size={64} color="#D1D5DB" />
            <Text className="text-gray-500 text-lg font-semibold mt-4 text-center">
              No Saved Articles
            </Text>
            <Text className="text-gray-400 text-sm text-center mt-2">
              Articles you bookmark will appear here
            </Text>
            <Text className="text-gray-400 text-xs text-center mt-4">
              Tip: Tap the bookmark icon on any article to save it
            </Text>
          </View>
        )}
      />
    </SafeAreaView>
  );
}