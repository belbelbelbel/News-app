import { useTheme } from "@/contexts/ThemeContext";
import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useCallback, useMemo, useState } from "react";
import { Dimensions, ScrollView, StatusBar, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import YoutubePlayer from "react-native-youtube-iframe";

interface VideoParams {
  id: string;
  videoId: string;
  title: string;
  category: string | string[];
  summary: string;
  publishedAt: string;
  image?: string;
}

export default function VideoScreen() {
  const router = useRouter();
  const { colors, getFontSize, isDark } = useTheme();
  const params = useLocalSearchParams<{ video?: string }>();
  const [playing, setPlaying] = useState(true);
  const [isFullScreen, setIsFullScreen] = useState(false);

  const video: VideoParams | null = useMemo(() => {
    if (!params.video) return null;
    try {
      return JSON.parse(params.video as string);
    } catch (error) {
      console.error("Failed to parse video params:", error);
      return null;
    }
  }, [params.video]);

  const toggleFullScreen = () => setIsFullScreen((prev) => !prev);

  const onChangeState = useCallback((state: string) => {
    if (state === "ended") setPlaying(false);
  }, []);

  if (!video) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: colors.screen, alignItems: "center", justifyContent: "center" }}>
        <Text style={{ color: colors.text }}>No video found.</Text>
      </SafeAreaView>
    );
  }

  const playerHeight = isFullScreen ? Dimensions.get("window").height * 0.85 : 240;

  const primaryCategory = Array.isArray(video.category) ? video.category[0] : video.category || "VOP";

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.screen }}>
      <StatusBar barStyle={isDark ? "light-content" : "dark-content"} />
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          paddingHorizontal: 16,
          paddingVertical: 16,
          backgroundColor: colors.card,
          borderBottomWidth: 1,
          borderBottomColor: colors.border
        }}
      >
        <TouchableOpacity onPress={() => router.back()} style={{ padding: 8 }}>
          <Ionicons name="arrow-back" size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={{ color: colors.text, fontSize: getFontSize("md"), fontWeight: "700" }}>{primaryCategory}</Text>
        <TouchableOpacity onPress={toggleFullScreen} style={{ padding: 8 }}>
          <Ionicons name={isFullScreen ? "contract" : "expand"} size={22} color={colors.text} />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={{ paddingBottom: 32 }} showsVerticalScrollIndicator={false}>
        <View style={{ backgroundColor: "#000", height: playerHeight }}>
          <YoutubePlayer
            height={playerHeight}
            play={playing}
            videoId={video.videoId || video.id}
            onChangeState={onChangeState}
          />
        </View>

        <View style={{ padding: 16 }}>
          <Text style={{ color: colors.muted, fontSize: getFontSize("xs"), textTransform: "uppercase", fontWeight: "700" }}>
            {primaryCategory}
          </Text>
          <Text style={{ color: colors.text, fontSize: getFontSize("xl"), fontWeight: "700", marginTop: 8 }}>
            {video.title}
          </Text>
          <Text style={{ color: colors.muted, marginTop: 6 }}>
            {new Date(video.publishedAt).toLocaleString(undefined, {
              month: "short",
              day: "numeric",
              year: "numeric",
              hour: "numeric",
              minute: "numeric"
            })}
          </Text>

          <View style={{ marginTop: 16, padding: 16, backgroundColor: colors.card, borderRadius: 20, borderWidth: 1, borderColor: colors.border }}>
            <Text style={{ color: colors.text, fontSize: getFontSize("md"), fontWeight: "700", marginBottom: 8 }}>
              Story
            </Text>
            <Text style={{ color: colors.muted, fontSize: getFontSize("sm"), lineHeight: 20 }}>
              {video.summary || "Watch the latest update from VOP News."}
            </Text>
          </View>

          <TouchableOpacity
            onPress={toggleFullScreen}
            style={{
              marginTop: 20,
              borderRadius: 16,
              backgroundColor: colors.primary,
              paddingVertical: 14,
              alignItems: "center",
              justifyContent: "center"
            }}
          >
            <Text style={{ color: "#fff", fontSize: getFontSize("md"), fontWeight: "700" }}>
              {isFullScreen ? "Exit Full Screen" : "View Full Screen"}
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

