import moment from "moment";
import { Image, Text, TouchableOpacity, View } from "react-native";
import BookmarkIcon from "./BookmarkIcon";

interface NewsCardProps {
  item: {
    title: string;
    image_url: string;
    publishedAt: string;
    pubDate?: string;
    category: string[];
    article_id?: string;
    description?: string;
    source_name?: string;
    link?: string;
    country?: string[];
  };
  onPress?: () => void;
  onBookmarkToggle?: (articleId: string, saved: boolean) => void;
}

export default function NewsCard({ item, onPress, onBookmarkToggle }: NewsCardProps) {
  const getTimeAgo = (dateString: string, pubDate?: string) => {
    // Use pubDate if available (new API format), otherwise use publishedAt
    const dateToUse = pubDate || dateString;
    if (!dateToUse) return "Just now";
    
    try {
      // Handle new API format: "2025-09-30 05:10:00" in UTC
      if (pubDate && pubDate.includes(' ')) {
        const utcTime = moment.utc(pubDate, "YYYY-MM-DD HH:mm:ss");
        return utcTime.local().fromNow();
      }
      
      // Handle old format
      const parsedDate = moment(new Date(dateToUse));
      return parsedDate.isValid() ? parsedDate.fromNow() : "Just now";
    } catch (error) {
      console.error("Error parsing date:", error);
      return "Just now";
    }
  };

  const getMainCategory = () => {
    if (item.category && Array.isArray(item.category) && item.category.length > 0) {
      return item.category[0];
    }
    return "News";
  };

  return (
    <TouchableOpacity 
      onPress={onPress}
      activeOpacity={0.8}
      className="bg-white rounded-2xl shadow-sm mx-4 mb-4 overflow-hidden"
    >
      <View className="flex-row p-4">
        {/* Image */}
        <View className="mr-4">
          <Image
            source={{ uri: item.image_url }}
            style={{ width: 80, height: 80 }}
            className="rounded-xl"
            resizeMode="cover"
          />
        </View>
        
        {/* Content */}
        <View className="flex-1">
          {/* Category and Time */}
          <View className="flex-row items-center mb-2">
            <View className="bg-red-100 px-2 py-1 rounded-md">
              <Text className="text-red-600 text-xs font-medium uppercase">
                {getMainCategory()}
              </Text>
            </View>
            <View className="flex-row items-center ml-2">
              <View className="w-1 h-1 bg-gray-400 rounded-full mr-2" />
              <Text className="text-gray-500 text-xs">
                {getTimeAgo(item.publishedAt, item.pubDate)}
              </Text>
            </View>
          </View>
          
          {/* Title */}
          <Text
            className="text-gray-900 text-sm font-bold leading-tight mb-2"
            numberOfLines={3}
          >
            {item.title}
          </Text>
          
          {/* Description - if available */}
          {item.description && (
            <Text
              className="text-gray-600 text-xs leading-tight"
              numberOfLines={2}
            >
              {item.description}
            </Text>
          )}
        </View>
        
        {/* Bookmark Icon */}
        <View className="ml-2">
          <BookmarkIcon
            article={{
              article_id: item.article_id || item.title,
              title: item.title,
              image_url: item.image_url,
              publishedAt: item.pubDate || item.publishedAt,
              category: item.category,
              country: item.country || [],
              description: item.description,
              source_name: item.source_name,
              link: item.link
            }}
            size={16}
            color="#666"
            onToggle={onBookmarkToggle}
          />
        </View>
      </View>
    </TouchableOpacity>
  );
}