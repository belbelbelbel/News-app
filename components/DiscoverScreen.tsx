import { useTheme } from "@/contexts/ThemeContext";
import { getVOPChannelVideos } from "@/utils/youtubeService";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useEffect, useMemo, useState } from "react";
import { ActivityIndicator, FlatList, StatusBar, Text, TextInput, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

interface VideoItem {
  id: string;
  title: string;
  videoId: string;
  category: string[];
  summary: string;
  publishedAt: string;
  image?: string;
}

type TimeFilter = "all" | "today" | "week" | "month";
type SortOption = "latest" | "oldest";

const fallbackVideos: VideoItem[] = [
  {
    id: "fallback-1",
    videoId: "dQw4w9WgXcQ",
    title: "VOP Live News Update",
    category: ["News"],
    summary: "Stay tuned with the latest updates from VOP News.",
    publishedAt: new Date().toISOString(),
    image: undefined
  }
];

const timeFilterOptions: { label: string; value: TimeFilter }[] = [
  { label: "Any time", value: "all" },
  { label: "Today", value: "today" },
  { label: "This week", value: "week" },
  { label: "This month", value: "month" }
];

const sortOptions: { label: string; value: SortOption }[] = [
  { label: "Latest", value: "latest" },
  { label: "Oldest", value: "oldest" }
];

const extractCategoriesFromDescription = (description?: string, fallback: string = "VOP"): string[] => {
  if (!description) return [fallback];
  const hashtags = description.match(/#(\w+)/g);
  if (!hashtags || hashtags.length === 0) {
    return [fallback];
  }
  const normalized = Array.from(new Set(hashtags.map((tag) => tag.replace("#", "").trim()).filter(Boolean)));
  return normalized.length > 0 ? normalized : [fallback];
};

const formatRelativeTime = (dateString: string) => {
  const published = new Date(dateString);
  const diff = Date.now() - published.getTime();
  const minute = 60 * 1000;
  const hour = 60 * minute;
  const day = 24 * hour;
  const week = 7 * day;
  const month = 30 * day;

  if (diff < hour) {
    const value = Math.max(1, Math.floor(diff / minute));
    return `${value} min${value > 1 ? "s" : ""} ago`;
  }
  if (diff < day) {
    const value = Math.floor(diff / hour);
    return `${value} hour${value > 1 ? "s" : ""} ago`;
  }
  if (diff < week) {
    const value = Math.floor(diff / day);
    return `${value} day${value > 1 ? "s" : ""} ago`;
  }
  if (diff < month) {
    const value = Math.floor(diff / week);
    return `${value} week${value > 1 ? "s" : ""} ago`;
  }
  const value = Math.floor(diff / month);
  return `${value} month${value > 1 ? "s" : ""} ago`;
};

export default function DiscoverScreen() {
  const router = useRouter();
  const { colors, getFontSize, isDark } = useTheme();

  const [videos, setVideos] = useState<VideoItem[]>(fallbackVideos);
  const [loading, setLoading] = useState(true);
  const [searchInput, setSearchInput] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [timeFilter, setTimeFilter] = useState<TimeFilter>("all");
  const [selectedTag, setSelectedTag] = useState("All");
  const [sortBy, setSortBy] = useState<SortOption>("latest");

  useEffect(() => {
    const fetchVideos = async () => {
      try {
        setLoading(true);
        const fetched = await getVOPChannelVideos(20);
        if (fetched.length > 0) {
          const mapped: VideoItem[] = fetched.map((video) => ({
            id: video.videoId,
            videoId: video.videoId,
            title: video.title,
            category: extractCategoriesFromDescription(video.description, video.channelTitle || "VOP"),
            summary: video.description || "Watch the latest update from VOP News.",
            publishedAt: video.publishedAt,
            image: video.thumbnail
          }));
          setVideos(mapped);
        }
      } catch (error) {
        console.error("Error loading YouTube videos:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchVideos();
  }, []);

  const categories = useMemo(() => {
    const unique = new Set<string>();
    videos.forEach((video) => {
      video.category?.forEach((cat) => {
        if (cat) unique.add(cat);
      });
    });
    return ["All", ...Array.from(unique)];
  }, [videos]);

  const filteredVideos = useMemo(() => {
    const now = Date.now();

    return videos
      .filter((video) => {
        const matchesQuery = searchQuery
          ? video.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
            video.summary.toLowerCase().includes(searchQuery.toLowerCase())
          : true;

        const matchesTag =
          selectedTag === "All" ? true : (video.category || []).some((cat) => cat === selectedTag);

        const published = new Date(video.publishedAt).getTime();
        const diff = now - published;

        const matchesTime =
          timeFilter === "all" ||
          (timeFilter === "today" && diff <= 24 * 60 * 60 * 1000) ||
          (timeFilter === "week" && diff <= 7 * 24 * 60 * 60 * 1000) ||
          (timeFilter === "month" && diff <= 30 * 24 * 60 * 60 * 1000);

        return matchesQuery && matchesTag && matchesTime;
      })
      .sort((a, b) => {
        const diff = new Date(a.publishedAt).getTime() - new Date(b.publishedAt).getTime();
        return sortBy === "latest" ? -diff : diff;
      });
  }, [videos, searchQuery, selectedTag, timeFilter, sortBy]);

  const handleSearch = () => setSearchQuery(searchInput.trim());

  const handleResetFilters = () => {
    setSearchInput("");
    setSearchQuery("");
    setTimeFilter("all");
    setSelectedTag("All");
    setSortBy("latest");
  };

  if (loading && videos.length === 0) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: colors.screen, alignItems: "center", justifyContent: "center" }}>
        <StatusBar barStyle={isDark ? "light-content" : "dark-content"} />
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={{ marginTop: 12, color: colors.text }}>Loading videos...</Text>
      </SafeAreaView>
    );
  }

  const renderVideoCard = ({ item }: { item: VideoItem }) => (
      <TouchableOpacity
      key={item.id}
      activeOpacity={0.85}
      style={{
        backgroundColor: colors.card,
        borderRadius: 24,
        marginHorizontal: 16,
        marginBottom: 16,
        borderWidth: 1,
        borderColor: colors.border,
        shadowColor: "#000",
        shadowOpacity: 0.05,
        shadowRadius: 8,
        shadowOffset: { width: 0, height: 4 },
        elevation: 2
      }}
      onPress={() =>
        router.push({
          pathname: "/video" as const,
          params: { video: JSON.stringify(item) }
        })
      }
    >
      <View
        style={{
          height: 180,
          borderTopLeftRadius: 24,
          borderTopRightRadius: 24,
          backgroundColor: "#E5E7EB",
          overflow: "hidden",
          alignItems: "center",
          justifyContent: "center"
        }}
      >
        {item.image ? (
          <View
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              backgroundColor: "#00000020"
            }}
          />
        ) : null}
        <Ionicons name="play-circle" size={48} color={colors.primary} />
      </View>
      <View style={{ padding: 20 }}>
        <Text style={{ textTransform: "uppercase", color: colors.muted, fontSize: getFontSize("xs"), fontWeight: "600" }}>
          #{item.category?.[0] ?? "VOP"}
        </Text>
        <Text
          style={{ color: colors.text, fontSize: getFontSize("lg"), fontWeight: "700", marginTop: 8 }}
          numberOfLines={2}
        >
          {item.title}
        </Text>
        <Text style={{ color: colors.muted, marginTop: 6 }} numberOfLines={2}>
          {item.summary}
        </Text>
        <View style={{ flexDirection: "row", alignItems: "center", marginTop: 10 }}>
          <Ionicons name="time-outline" size={16} color={colors.muted} />
          <Text style={{ color: colors.muted, marginLeft: 6 }}>
            {formatRelativeTime(item.publishedAt)} •{" "}
            {new Date(item.publishedAt).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" })}
          </Text>
        </View>
      </View>
      </TouchableOpacity>
    );

  const listHeader = (
    <>
      <View
        style={{
          paddingHorizontal: 16,
          paddingVertical: 18,
          backgroundColor: colors.card,
          marginHorizontal: 16,
          marginBottom: 16,
          borderRadius: 24,
          shadowColor: "#000",
          shadowOpacity: 0.05,
          shadowRadius: 8,
          shadowOffset: { width: 0, height: 4 },
          elevation: 2
        }}
      >
        <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
          <View style={{ flexDirection: "row", alignItems: "center" }}>
            <View style={{ width: 4, height: 32, backgroundColor: colors.primary, borderRadius: 999, marginRight: 12 }} />
            <View>
              <Text style={{ color: colors.muted, fontSize: getFontSize("xs"), fontWeight: "600" }}>Videos</Text>
              <Text style={{ fontSize: getFontSize("xl"), fontWeight: "700", color: colors.text }}>Latest shows & clips</Text>
            </View>
          </View>
          <TouchableOpacity style={{ padding: 8 }}>
            <Ionicons name="notifications-outline" size={24} color={colors.text} />
          </TouchableOpacity>
        </View>
      </View>

      <View
        style={{
          marginHorizontal: 16,
          backgroundColor: colors.card,
          borderRadius: 24,
          padding: 16,
          borderWidth: 1,
          borderColor: colors.border,
          shadowColor: "#000",
          shadowOpacity: 0.03,
          shadowRadius: 6,
          shadowOffset: { width: 0, height: 3 }
        }}
      >
        <Text style={{ color: colors.muted, fontWeight: "600", marginBottom: 8 }}>Search videos</Text>
        <View style={{ flexDirection: "row", alignItems: "center" }}>
          <View
            style={{
              flex: 1,
              borderWidth: 1,
              borderColor: colors.border,
              borderRadius: 16,
              flexDirection: "row",
              alignItems: "center",
              paddingHorizontal: 14,
              paddingVertical: 10
            }}
          >
            <Ionicons name="search" size={18} color={colors.muted} />
            <TextInput
              style={{ flex: 1, marginLeft: 8, color: colors.text, fontSize: getFontSize("md") }}
              placeholder="Search videos by title or topic"
              placeholderTextColor={colors.muted}
              value={searchInput}
              onChangeText={setSearchInput}
              returnKeyType="search"
              onSubmitEditing={handleSearch}
            />
          </View>
          <TouchableOpacity
            onPress={handleSearch}
            activeOpacity={0.85}
            style={{
              marginLeft: 12,
              backgroundColor: colors.primary,
              borderRadius: 16,
              paddingVertical: 12,
              paddingHorizontal: 16
            }}
          >
            <Text style={{ color: "#fff", fontWeight: "700" }}>Search</Text>
          </TouchableOpacity>
        </View>

        <View style={{ flexDirection: "row", marginTop: 14 }}>
          {timeFilterOptions.map((option) => {
            const active = option.value === timeFilter;
            return (
              <TouchableOpacity
                key={option.value}
                onPress={() => setTimeFilter(option.value)}
                style={{
                  paddingHorizontal: 12,
                  paddingVertical: 8,
                  borderRadius: 999,
                  marginRight: 8,
                  backgroundColor: active ? colors.primary : colors.screen,
                  borderWidth: 1,
                  borderColor: active ? colors.primary : colors.border
                }}
              >
                <Text style={{ color: active ? "#fff" : colors.text, fontSize: getFontSize("xs"), fontWeight: "600" }}>
                  {option.label}
          </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <View style={{ flexDirection: "row", alignItems: "center", marginTop: 16 }}>
          {sortOptions.map((option) => {
            const active = option.value === sortBy;
            return (
              <TouchableOpacity
                key={option.value}
                onPress={() => setSortBy(option.value)}
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  marginRight: 12,
                  paddingVertical: 6,
                  paddingHorizontal: 12,
                  borderRadius: 12,
                  backgroundColor: active ? colors.primary : colors.screen,
                  borderWidth: 1,
                  borderColor: active ? colors.primary : colors.border
                }}
              >
                <Ionicons
                  name={option.value === "latest" ? "arrow-down" : "arrow-up"}
                  size={14}
                  color={active ? "#fff" : colors.text}
                />
                <Text style={{ marginLeft: 6, color: active ? "#fff" : colors.text, fontWeight: "600" }}>{option.label}</Text>
              </TouchableOpacity>
            );
          })}
          <TouchableOpacity onPress={handleResetFilters} style={{ marginLeft: "auto" }}>
            <Text style={{ color: colors.primary, fontWeight: "600" }}>Reset filters</Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={{ marginTop: 20, marginBottom: 12 }}>
        <Text style={{ marginLeft: 16, marginBottom: 8, color: colors.muted, fontWeight: "600" }}>Filter by shows</Text>
        <View style={{ flexDirection: "row", flexWrap: "wrap", paddingHorizontal: 16 }}>
          {categories.map((category) => {
            const active = category === selectedTag;
            return (
              <TouchableOpacity
                key={category}
                style={{
                  paddingHorizontal: 14,
                  paddingVertical: 8,
                  borderRadius: 999,
                  marginRight: 8,
                  marginBottom: 8,
                  backgroundColor: active ? colors.primary : colors.card,
                  borderWidth: 1,
                  borderColor: active ? colors.primary : colors.border
                }}
                onPress={() => setSelectedTag(category)}
              >
                <Text style={{ color: active ? "#fff" : colors.text, fontWeight: "600", fontSize: getFontSize("xs") }}>
                  {category}
          </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>
    </>
  );

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.screen }}>
      <StatusBar barStyle={isDark ? "light-content" : "dark-content"} />
      <FlatList
        data={filteredVideos}
        keyExtractor={(item) => item.id}
        renderItem={renderVideoCard}
        contentContainerStyle={{ paddingBottom: 40, paddingTop: 12 }}
        ListHeaderComponent={listHeader}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={() => (
          <View style={{ alignItems: "center", padding: 32 }}>
            <Ionicons name="videocam-off" size={48} color={colors.muted} />
            <Text style={{ color: colors.text, fontSize: getFontSize("md"), fontWeight: "700", marginTop: 16 }}>
              No videos match your filters
            </Text>
            <Text style={{ color: colors.muted, textAlign: "center", marginTop: 8 }}>
              Try changing the date range or clearing the search query.
            </Text>
          </View>
        )}
      />
    </SafeAreaView>
  );
}