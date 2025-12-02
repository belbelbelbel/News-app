import { useLanguage } from "@/contexts/LanguageContext";
import { isArticleSaved, SavedArticle, toggleArticleSave } from "@/utils/storage";
import { hasAccount } from "@/utils/userStorage";
import { Ionicons } from "@expo/vector-icons";
import axios from "axios";
import { useLocalSearchParams, useRouter } from "expo-router";
import moment from "moment";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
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
  const { t } = useLanguage();
  
  const query = params.query as string || "";
  const categories = params.categories ? JSON.parse(params.categories as string) : [];
  const countries = params.countries ? JSON.parse(params.countries as string) : [];


  const [results, setResults] = useState<NewsResult[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>("");
  const [savedStates, setSavedStates] = useState<{[key: string]: boolean}>({});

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

      let apiUrl = `https://newsdata.io/api/1/news?apikey=${API_KEY}&language=en&image=1&removeduplicate=1&size=10`;
      if (query.trim()) {
        apiUrl += `&q=${encodeURIComponent(query)}`;
      }
      

      if (categories.length > 0) {
        apiUrl += `&category=${categories.join(",")}`;
      }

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
  const getTimeAgo = (dateString: string) => {
    if (!dateString) return "Recently";
    
    try {

      if (dateString.includes(' ') && !dateString.includes('T')) {
        const utcTime = moment.utc(dateString, "YYYY-MM-DD HH:mm:ss");
        return utcTime.local().fromNow();
      }
      

      const parsedDate = moment(dateString);
      return parsedDate.isValid() ? parsedDate.fromNow() : "Recently";
    } catch (error) {
      console.error("Error parsing date:", error);
      return "Recently";
    }
  };


  const getMainCategory = (categories: string[]) => {
    if (!categories || categories.length === 0) return "News";
    return categories[0].charAt(0).toUpperCase() + categories[0].slice(1);
  };


  const getMainCountry = (countries: string[]) => {
    if (!countries || countries.length === 0) return "";
    return countries[0].toUpperCase();
  };

  useEffect(() => {
    fetchNews();
  }, []);

  const renderNewsCard = ({ item }: { item: NewsResult }) => {
    const isSaved = savedStates[item.article_id] || false;
    
    return (
      <TouchableOpacity 
        className="bg-white rounded-2xl mx-4 mb-4 shadow-lg shadow-gray-200 overflow-hidden"
        activeOpacity={0.9}
        onPress={async () => {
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
              params: { article: JSON.stringify(item) },
            } as any);
          } catch (error) {
            console.error("Error checking account before opening search result article:", error);
          }
        }}
      >
        <View className="relative">
          <Image
            source={{ uri: item.image_url || item.source_icon }}
            className="w-full h-48"
            resizeMode="cover"
          />
          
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

        <View className="p-4">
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
          <Text 
            className="text-gray-900 text-lg font-bold leading-tight mb-2"
            numberOfLines={2}
          >
            {item.title}
          </Text>

          {item.description && (
            <Text 
              className="text-gray-600 text-sm leading-relaxed mb-3"
              numberOfLines={3}
            >
              {item.description}
            </Text>
          )}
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

  if (loading) {
    return (
      <SafeAreaView className="flex-1 bg-gray-50">
        <StatusBar barStyle="dark-content" />
        <View className="flex-row items-center px-4 py-4 bg-white shadow-sm">
          <TouchableOpacity 
            onPress={() => router.back()}
            className="p-2 -ml-2"
          >
            <Ionicons name="arrow-back" size={24} color="#333" />
          </TouchableOpacity>
          <Text className="text-xl font-bold text-gray-900 ml-2">
            {t("searchResults")}
          </Text>
        </View>
        
        <View className="flex-1 justify-center items-center">
          <ActivityIndicator size="large" color="#DC2626" />
          <Text className="text-gray-500 mt-4">{t("searchingForNews")}</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      <StatusBar barStyle="dark-content" />
      <View className="bg-white shadow-sm hidden">
      </View>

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
            <Text className="text-white font-semibold">{t("tryAgain")}</Text>
          </TouchableOpacity>
        </View>
      ) : (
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
                {t("noArticlesFound")}
              </Text>
              <Text className="text-gray-400 text-sm text-center mt-2">
                {t("tryAdjustingSearch")}
              </Text>
            </View>
          )}
        />
      )}
    </SafeAreaView>
  );
}