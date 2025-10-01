import { isArticleSaved, SavedArticle, toggleArticleSave } from "@/utils/storage";
import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import moment from "moment";
import { useEffect, useState } from "react";
import {
    Alert,
    Image,
    Linking,
    ScrollView,
    StatusBar,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

interface ArticleData {
  article_id: string;
  title: string;
  description?: string;
  content?: string;
  link: string;
  image_url?: string;
  source_name: string;
  source_icon?: string;
  pubDate: string;
  pubDateTZ: string;
  country: string[];
  category: string[];
  creator?: string[];
}

export default function ArticleDetailScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  
  // Parse article data
  const article: ArticleData = params.article 
    ? JSON.parse(params.article as string) 
    : null;

  const [isSaved, setIsSaved] = useState(false);
  const [loading, setLoading] = useState(true);

  // Check if article is saved
  useEffect(() => {
    const checkSavedStatus = async () => {
      if (article?.article_id) {
        const saved = await isArticleSaved(article.article_id);
        setIsSaved(saved);
      }
      setLoading(false);
    };
    checkSavedStatus();
  }, [article]);

  // Format publication time properly
  const getFormattedTime = () => {
    if (!article?.pubDate) return "Recently";
    
    try {
      // Handle the new API format: "2025-09-30 05:10:00" in UTC
      const utcTime = moment.utc(article.pubDate, "YYYY-MM-DD HH:mm:ss");
      const localTime = utcTime.local();
      
      // Check if it's today
      if (localTime.isSame(moment(), 'day')) {
        return localTime.fromNow(); // "2 hours ago"
      }
      
      // Check if it's yesterday
      if (localTime.isSame(moment().subtract(1, 'day'), 'day')) {
        return `Yesterday at ${localTime.format('h:mm A')}`;
      }
      
      // Check if it's within the last week
      if (localTime.isAfter(moment().subtract(7, 'days'))) {
        return `${localTime.format('dddd')} at ${localTime.format('h:mm A')}`;
      }
      
      // Older articles
      return localTime.format('MMM D, YYYY [at] h:mm A');
    } catch (error) {
      console.error('Error formatting date:', error);
      return "Recently";
    }
  };

  // Handle bookmark toggle
  const handleBookmarkToggle = async () => {
    if (!article) return;
    
    try {
      const savedArticle: SavedArticle = {
        article_id: article.article_id,
        title: article.title,
        image_url: article.image_url || article.source_icon || "",
        publishedAt: article.pubDate,
        category: article.category || [],
        country: article.country || [],
        description: article.description,
        source_name: article.source_name,
        link: article.link,
      };
      
      const newSavedState = await toggleArticleSave(savedArticle);
      setIsSaved(newSavedState);
      
      // Show feedback
      Alert.alert(
        newSavedState ? "Article Saved!" : "Article Removed",
        newSavedState 
          ? "This article has been saved to your bookmarks." 
          : "This article has been removed from your bookmarks.",
        [{ text: "OK" }]
      );
    } catch (error) {
      console.error("Error toggling bookmark:", error);
      Alert.alert("Error", "Failed to save article. Please try again.");
    }
  };

  // Open external link
  const handleOpenLink = async () => {
    if (!article?.link) return;
    
    try {
      const supported = await Linking.canOpenURL(article.link);
      if (supported) {
        await Linking.openURL(article.link);
      } else {
        Alert.alert("Error", "Cannot open this link.");
      }
    } catch (error) {
      console.error("Error opening link:", error);
      Alert.alert("Error", "Failed to open link.");
    }
  };

  // Get main category
  const getMainCategory = () => {
    if (article?.category && article.category.length > 0) {
      return article.category[0].charAt(0).toUpperCase() + article.category[0].slice(1);
    }
    return "News";
  };

  // Get main country
  const getMainCountry = () => {
    if (article?.country && article.country.length > 0) {
      return article.country[0].toUpperCase();
    }
    return "";
  };

  if (!article) {
    return (
      <SafeAreaView className="flex-1 bg-gray-50">
        <StatusBar barStyle="dark-content" />
        <View className="flex-1 justify-center items-center">
          <Ionicons name="alert-circle-outline" size={64} color="#EF4444" />
          <Text className="text-red-600 text-lg font-semibold mt-4">
            Article not found
          </Text>
          <TouchableOpacity
            onPress={() => router.back()}
            className="bg-red-600 px-6 py-3 rounded-xl mt-4"
          >
            <Text className="text-white font-semibold">Go Back</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-white">
      <StatusBar barStyle="dark-content" />
      
      {/* Header */}
      <View className="flex-row items-center justify-between px-4 py-3 bg-white border-b border-gray-100">
        <TouchableOpacity 
          onPress={() => router.back()}
          className="p-2 -ml-2"
        >
          <Ionicons name="arrow-back" size={24} color="#333" />
        </TouchableOpacity>
        
        <View className="flex-1 mx-4">
          <Text className="text-lg font-bold text-gray-900 text-center">
            Article
          </Text>
        </View>
        
        <TouchableOpacity
          onPress={handleBookmarkToggle}
          className="p-2 -mr-2"
          disabled={loading}
        >
          <Ionicons 
            name={isSaved ? "bookmark" : "bookmark-outline"} 
            size={24} 
            color={isSaved ? "#DC2626" : "#666"}
          />
        </TouchableOpacity>
      </View>

      <ScrollView 
        className="flex-1" 
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 100 }}
      >
        {/* Hero Image */}
        {article.image_url && (
          <View className="relative">
            <Image
              source={{ uri: article.image_url }}
              className="w-full h-64"
              resizeMode="cover"
            />
            <View className="absolute inset-0 bg-black/20" />
          </View>
        )}

        {/* Content */}
        <View className="p-6">
          {/* Meta Information */}
          <View className="flex-row items-center flex-wrap mb-4">
            <View className="bg-red-100 px-3 py-1 rounded-full">
              <Text className="text-red-600 text-sm font-medium">
                {getMainCategory()}
              </Text>
            </View>
            
            {getMainCountry() && (
              <View className="bg-blue-100 px-3 py-1 rounded-full ml-2">
                <Text className="text-blue-600 text-sm font-medium">
                  {getMainCountry()}
                </Text>
              </View>
            )}
            
            <View className="flex-1" />
            
            <Text className="text-gray-500 text-sm">
              {getFormattedTime()}
            </Text>
          </View>

          {/* Title */}
          <Text className="text-2xl font-bold text-gray-900 leading-tight mb-4">
            {article.title}
          </Text>

          {/* Source & Author */}
          <View className="flex-row items-center mb-6 pb-4 border-b border-gray-100">
            {article.source_icon && (
              <Image
                source={{ uri: article.source_icon  }}
                className="w-8 h-8 rounded-full mr-3"
                resizeMode="cover"
              />
            )}
            <View className="flex-1">
              <Text className="text-gray-900 font-medium">
                {article.source_name || "Unknown Source"}
              </Text>
              {article.creator && article.creator.length > 0 && (
                <Text className="text-gray-600 text-sm">
                  By {article.creator.join(", ")}
                </Text>
              )}
            </View>
          </View>

          {/* Description */}
          {article.description ? (
            <View className="mb-6">
              <Text className="text-gray-700 text-base leading-relaxed">
                {article.description}
              </Text>
            </View>
          ) : (
            <View className="mb-6 p-4 bg-gray-50 rounded-xl">
              <Text className="text-gray-600 text-base leading-relaxed text-center">
                Preview not available for this article.
              </Text>
            </View>
          )}

          {/* Content Notice */}
          {article.content === "ONLY AVAILABLE IN PAID PLANS" && (
            <View className="mb-6 p-4 bg-blue-50 rounded-xl border border-blue-200">
              <View className="flex-row items-center mb-2">
                <Ionicons name="information-circle" size={20} color="#2563EB" />
                <Text className="text-blue-900 font-semibold ml-2">
                  Full Content Available
                </Text>
              </View>
              <Text className="text-blue-800 text-sm leading-relaxed">
                The complete article content is available on the original source. 
                Tap "Read Full Article" below to view the complete story.
              </Text>
            </View>
          )}

          {/* Action Buttons */}
          <View className="space-y-3">
            <TouchableOpacity
              onPress={handleOpenLink}
              className="bg-red-600 rounded-xl py-4 px-6 shadow-lg shadow-red-200"
            >
              <View className="flex-row items-center justify-center">
                <Ionicons name="open-outline" size={20} color="white" />
                <Text className="text-white text-lg font-bold ml-2">
                  Read Full Article
                </Text>
              </View>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={handleBookmarkToggle}
              className={`rounded-xl py-4 px-6 border-2 ${
                isSaved 
                  ? 'border-red-600 bg-red-50' 
                  : 'border-gray-300 bg-white'
              }`}
            >
              <View className="flex-row items-center justify-center">
                <Ionicons 
                  name={isSaved ? "bookmark" : "bookmark-outline"} 
                  size={20} 
                  color={isSaved ? "#DC2626" : "#666"}
                />
                <Text className={`text-lg font-semibold ml-2 ${
                  isSaved ? 'text-red-600' : 'text-gray-700'
                }`}>
                  {isSaved ? "Remove from Saved" : "Save for Later"}
                </Text>
              </View>
            </TouchableOpacity>
          </View>

          {/* Additional Categories */}
          {article.category && article.category.length > 1 && (
            <View className="mt-6 pt-4 border-t border-gray-100">
              <Text className="text-gray-900 font-semibold mb-3">
                Related Categories
              </Text>
              <View className="flex-row flex-wrap">
                {article.category.slice(1).map((category, index) => (
                  <View 
                    key={index}
                    className="bg-gray-100 px-3 py-1 rounded-full mr-2 mb-2"
                  >
                    <Text className="text-gray-700 text-sm capitalize">
                      {category}
                    </Text>
                  </View>
                ))}
              </View>
            </View>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}