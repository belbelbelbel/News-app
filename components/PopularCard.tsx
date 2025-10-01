import moment from "moment";
import { Image, Text, TouchableOpacity, useWindowDimensions, View } from "react-native";
import BookmarkIcon from "./BookmarkIcon";

interface PopularCardProps {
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

export default function PopularCard({ item, onPress, onBookmarkToggle }: PopularCardProps) {
  const { width } = useWindowDimensions();
  const cardWidth = width * 0.85;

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
      activeOpacity={0.9}
      style={{ width: cardWidth, marginHorizontal: 8 }}
      className="rounded-2xl overflow-hidden bg-white shadow-lg"
    >
      <View className="relative">
        {/* News Image */}
        <Image
          source={{ uri: item.image_url }}
          style={{ width: "100%", height: 220 }}
          resizeMode="cover"
        />
        
        <View className="absolute inset-0 bg-black/30" />
        
        {/* Bookmark Icon - Top Right */}
        <View className="absolute top-4 right-4 bg-black/20 rounded-full p-2">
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
            size={18}
            color="white"
            onToggle={onBookmarkToggle}
          />
        </View>
        
        {/* Content Overlay - Bottom */}
        <View className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 via-black/60 to-transparent p-4">
          {/* Category and Time */}
          <View className="flex-row items-center mb-3">
            <View className="bg-red-600 px-2 py-1 rounded-full">
              <Text className="text-white text-xs font-medium uppercase">
                {getMainCategory()}
              </Text>
            </View>
            <View className="flex-row items-center ml-3">
              <View className="w-1.5 h-1.5 bg-white rounded-full mr-2" />
              <Text className="text-white text-xs">
                {getTimeAgo(item.publishedAt, item.pubDate)}
              </Text>
            </View>
          </View>
          
          {/* Title */}
          <Text
            className="text-white text-lg font-bold leading-tight"
            numberOfLines={3}
          >
            {item.title}
          </Text>
        </View>
      </View>
    </TouchableOpacity>
  );
}