import { isArticleSaved, SavedArticle, toggleArticleSave } from "@/utils/storage";
import { Ionicons } from "@expo/vector-icons";
import axios from "axios";
import { useLocalSearchParams, useRouter } from "expo-router";
import moment from "moment";
import { useEffect, useState } from "react";
import {
    ActivityIndicator,
    FlatList,
    Image,
    StatusBar,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

interface NewsResult {
  article_id: string;
  title: string;
  description?: string;
  content?: string;
  link: string;
  image_url?: string;
  video_url?: string;
  source_id: string;
  source_name: string;
  source_url: string;
  source_icon: string;
  language: string;
  country: string[];
  category: string[];
  pubDate: string;
  pubDateTZ: string;
}

export default function ResultsScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  
  // Parse parameters
  const query = params.query as string || "";
  const categories = params.categories ? JSON.parse(params.categories as string) : [];
  const countries = params.countries ? JSON.parse(params.countries as string) : [];

  // State
  const [results, setResults] = useState<NewsResult[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>("");
  const [savedStates, setSavedStates] = useState<{[key: string]: boolean}>({});

  // Fetch news results
  const fetchNews = async () => {
    try {
      setLoading(true);
      setError("");

      const API_KEY = process.env.EXPO_PUBLIC_API_KEY;
      if (!API_KEY) {
        setError("API key not configured");
        setLoading(false);
        return;
      }

      // Build API URL
      let apiUrl = `https://newsdata.io/api/1/news?apikey=${API_KEY}&language=en&image=1&removeduplicate=1&size=10`;
      if (query.trim()) {
        apiUrl += `&q=${encodeURIComponent(query)}`;
      }
      
      // Add category parameter
      if (categories.length > 0) {
        apiUrl += `&category=${categories.join(",")}`;
      }
      
      // Add country parameter
      if (countries.length > 0) {
        const countryMap: {[key: string]: string} = {
          "India": "in",
          "Australia": "au", 
          "United States": "us",
          "France": "fr",
          "UK": "gb",
          "Germany": "de",
          "Japan": "jp",
          "Israel": "il",
          "Canada": "ca",
          "South Africa": "za",
          "Brazil": "br"
        };
        const countryCodes = countries.map((country: string) => countryMap[country] || country.toLowerCase()).filter(Boolean);
        if (countryCodes.length > 0) {
          apiUrl += `&country=${countryCodes.join(",")}`;
        }
      }

      console.log("Fetching from:", apiUrl);
      
      const response = await axios.get(apiUrl);
      
      if (response.data.status === "success" && response.data.results) {
        const newsData = response.data.results.filter((item: any) => 
          item.title && item.link && (item.image_url || item.source_icon)
        );
        setResults(newsData);
        
        // Check saved states for all articles
        const savedStatuses: {[key: string]: boolean} = {};
        for (const article of newsData) {
          savedStatuses[article.article_id] = await isArticleSaved(article.article_id);
        }
        setSavedStates(savedStatuses);
        
      } else {
        setError("No results found");
      }
    } catch (err: any) {
      console.error("Error fetching news:", err);
      if (err.response?.status === 401) {
        setError("Invalid API key or quota exceeded");
      } else {
        setError("Failed to fetch news. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  // Handle bookmark toggle
  const handleBookmarkToggle = async (article: NewsResult) => {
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
      setSavedStates(prev => ({
        ...prev,
        [article.article_id]: newSavedState
      }));
    } catch (error) {
      console.error("Error toggling bookmark:", error);
    }
  };

  // Format time with proper handling of new API format
  const getTimeAgo = (dateString: string) => {
    if (!dateString) return "Recently";
    
    try {
      // Handle new API format: "2025-09-30 05:10:00" in UTC
      if (dateString.includes(' ') && !dateString.includes('T')) {
        const utcTime = moment.utc(dateString, "YYYY-MM-DD HH:mm:ss");
        return utcTime.local().fromNow();
      }
      
      // Handle ISO format or other formats
      const parsedDate = moment(dateString);
      return parsedDate.isValid() ? parsedDate.fromNow() : "Recently";
    } catch (error) {
      console.error("Error parsing date:", error);
      return "Recently";
    }
  };

  // Get main category
  const getMainCategory = (categories: string[]) => {
    if (!categories || categories.length === 0) return "News";
    return categories[0].charAt(0).toUpperCase() + categories[0].slice(1);
  };

  // Get main country
  const getMainCountry = (countries: string[]) => {
    if (!countries || countries.length === 0) return "";
    return countries[0].toUpperCase();
  };

  useEffect(() => {
    fetchNews();
  }, []);

  // Render news card
  const renderNewsCard = ({ item }: { item: NewsResult }) => {
    const isSaved = savedStates[item.article_id] || false;
    
    return (
      <TouchableOpacity 
        className="bg-white rounded-2xl mx-4 mb-4 shadow-lg shadow-gray-200 overflow-hidden"
        activeOpacity={0.9}
        onPress={() => console.log("Open article:", item.link)}
      >
        {/* Image */}
        <View className="relative">
          <Image
            source={{ uri: item.image_url || item.source_icon }}
            className="w-full h-48"
            resizeMode="cover"
          />
          
          {/* Bookmark Icon */}
          <View className="absolute top-3 right-3 bg-black/50 rounded-full p-2">
            <TouchableOpacity
              onPress={() => handleBookmarkToggle(item)}
              activeOpacity={0.7}
            >
              <Ionicons
                name={isSaved ? "bookmark" : "bookmark-outline"}
                size={20}
                color="white"
              />
            </TouchableOpacity>
          </View>
        </View>

        {/* Content */}
        <View className="p-4">
          {/* Category & Country & Time */}
          <View className="flex-row items-center mb-2">
            <View className="bg-red-100 px-2 py-1 rounded-md">
              <Text className="text-red-600 text-xs font-medium uppercase">
                {getMainCategory(item.category)}
              </Text>
            </View>
            
            {getMainCountry(item.country) && (
              <View className="bg-blue-100 px-2 py-1 rounded-md ml-2">
                <Text className="text-blue-600 text-xs font-medium">
                  {getMainCountry(item.country)}
                </Text>
              </View>
            )}
            
            <View className="flex-1" />
            
            <Text className="text-gray-500 text-xs">
              {getTimeAgo(item.pubDate)}
            </Text>
          </View>

          {/* Title */}
          <Text 
            className="text-gray-900 text-lg font-bold leading-tight mb-2"
            numberOfLines={2}
          >
            {item.title}
          </Text>

          {/* Description */}
          {item.description && (
            <Text 
              className="text-gray-600 text-sm leading-relaxed mb-3"
              numberOfLines={3}
            >
              {item.description}
            </Text>
          )}

          {/* Source */}
          <View className="flex-row items-center">
            {item.source_icon && (
              <Image
                source={{ uri: item.source_icon }}
                className="w-4 h-4 rounded mr-2"
                resizeMode="cover"
              />
            )}
            <Text className="text-gray-500 text-xs font-medium">
              {item.source_name || "Unknown Source"}
            </Text>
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
        <View className="flex-row items-center px-4 py-4 bg-white shadow-sm">
          <TouchableOpacity 
            onPress={() => router.back()}
            className="p-2 -ml-2"
          >
            <Ionicons name="arrow-back" size={24} color="#333" />
          </TouchableOpacity>
          <Text className="text-xl font-bold text-gray-900 ml-2">
            Search Results
          </Text>
        </View>
        
        <View className="flex-1 justify-center items-center">
          <ActivityIndicator size="large" color="#DC2626" />
          <Text className="text-gray-500 mt-4">Searching for news...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      <StatusBar barStyle="dark-content" />
      
      {/* Header */}
      <View className="bg-white shadow-sm">
        <View className="flex-row items-center px-4 py-4">
          <TouchableOpacity 
            onPress={() => router.back()}
            className="p-2 -ml-2"
          >
            <Ionicons name="arrow-back" size={24} color="#333" />
          </TouchableOpacity>
          <View className="flex-1 ml-2">
            <Text className="text-xl font-bold text-gray-900">
              Search Results
            </Text>
            {!error && (
              <Text className="text-sm text-gray-600">
                {results.length} articles found
              </Text>
            )}
          </View>
        </View>
        
        {/* Search Summary */}
        {(query || categories.length > 0 || countries.length > 0) && (
          <View className="px-4 pb-4 border-t border-gray-100">
            {query && (
              <Text className="text-sm text-gray-600">
                Query: "{query}"
              </Text>
            )}
            {categories.length > 0 && (
              <Text className="text-sm text-gray-600">
                Categories: {categories.join(", ")}
              </Text>
            )}
            {countries.length > 0 && (
              <Text className="text-sm text-gray-600">
                Countries: {countries.join(", ")}
              </Text>
            )}
          </View>
        )}
      </View>

      {/* Error State */}
      {error ? (
        <View className="flex-1 justify-center items-center px-8">
          <Ionicons name="alert-circle-outline" size={64} color="#EF4444" />
          <Text className="text-red-600 text-lg font-semibold mt-4 text-center">
            {error}
          </Text>
          <TouchableOpacity
            onPress={fetchNews}
            className="bg-red-600 px-6 py-3 rounded-xl mt-4"
          >
            <Text className="text-white font-semibold">Try Again</Text>
          </TouchableOpacity>
        </View>
      ) : (
        /* Results List */
        <FlatList
          data={results}
          renderItem={renderNewsCard}
          keyExtractor={(item) => item.article_id}
          contentContainerStyle={{
            paddingTop: 16,
            paddingBottom: 100,
          }}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={() => (
            <View className="flex-1 justify-center items-center px-8 py-20">
              <Ionicons name="newspaper-outline" size={64} color="#D1D5DB" />
              <Text className="text-gray-500 text-lg font-semibold mt-4 text-center">
                No articles found
              </Text>
              <Text className="text-gray-400 text-sm text-center mt-2">
                Try adjusting your search criteria
              </Text>
            </View>
          )}
        />
      )}
    </SafeAreaView>
  );
}