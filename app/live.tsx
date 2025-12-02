import { useLanguage } from "@/contexts/LanguageContext";
import { useLive } from "@/contexts/LiveContext";
import { useTheme } from "@/contexts/ThemeContext";
import {
  FALLBACK_VIDEO_ID,
  getRadioLiveVideoId,
  getTvLiveVideoId,
} from "@/utils/youtubeService";
import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect, useRouter } from "expo-router";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Dimensions,
  StatusBar,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import YoutubePlayer from "react-native-youtube-iframe";

type StationType = "radio" | "tv";

export default function LiveScreen() {
  const router = useRouter();
  const { colors, getFontSize, isDark } = useTheme();
  const { t } = useLanguage();
  const { startLive, minimizeLive, closeLive, videoId, setVideoId } = useLive();

  const [station, setStation] = useState<StationType>("tv");
  const [radioVideoId, setRadioVideoId] = useState<string | null>(null);
  const [tvVideoId, setTvVideoId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [playing, setPlaying] = useState(true);

  useFocusEffect(
    useCallback(() => {
      startLive("VOP Live Stations");
      return () => {
        // keep live active when leaving unless explicitly closed
      };
    }, [startLive])
  );

  useEffect(() => {
    const fetchLiveForStation = async (target: StationType) => {
      setLoading(true);
      try {
        let id: string | null = null;

        if (target === "radio") {
          id = await getRadioLiveVideoId();
        } else {
          id = await getTvLiveVideoId();
        }

        if (!id) {
          id = FALLBACK_VIDEO_ID;
        }

        if (target === "radio") {
          setRadioVideoId(id);
        } else {
          setTvVideoId(id);
        }

        // Sync with global live context so mini-player uses current station
        setVideoId(id);
      } catch (error) {
        console.error("Error loading live video:", error);
        setVideoId(FALLBACK_VIDEO_ID);
      } finally {
        setLoading(false);
      }
    };

    if (station === "radio" && !radioVideoId) {
      fetchLiveForStation("radio");
    } else if (station === "tv" && !tvVideoId) {
      fetchLiveForStation("tv");
    } else {
      // We already have an ID for this station
      const existingId = station === "radio" ? radioVideoId : tvVideoId;
      if (existingId && existingId !== videoId) {
        setVideoId(existingId);
      }
      setLoading(false);
    }
  }, [station, radioVideoId, tvVideoId, setVideoId, videoId]);

  const handleMinimize = () => {
    minimizeLive();
    router.back();
  };

  const handleClose = () => {
    setPlaying(false);
    closeLive();
    router.back();
  };

  const screenWidth = Dimensions.get("window").width;
  const playerHeight = screenWidth * (9 / 16); // 16:9

  const activeVideoId = useMemo(
    () => (station === "radio" ? radioVideoId : tvVideoId) || videoId,
    [station, radioVideoId, tvVideoId, videoId]
  );

  const stationTitle = station === "radio" ? t("radioLive") : t("tvLive");
  const stationSubtitle =
    station === "radio"
      ? t("aboutRadioLive")
      : t("aboutTvLive");

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.screen }}>
      <StatusBar barStyle={isDark ? "light-content" : "dark-content"} />

      {/* Header */}
      <View
        style={{
          paddingHorizontal: 16,
          paddingVertical: 16,
          backgroundColor: colors.card,
          borderBottomWidth: 1,
          borderBottomColor: colors.border,
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <TouchableOpacity onPress={handleClose} style={{ padding: 8 }}>
          <Ionicons name="close" size={24} color={colors.text} />
        </TouchableOpacity>

        <View style={{ flex: 1, alignItems: "center" }}>
          <Text
            style={{
              color: colors.text,
              fontSize: getFontSize("lg"),
              fontWeight: "700",
            }}
          >
            {t("liveBroadcast")}
          </Text>
          <Text
            style={{
              color: colors.muted,
              fontSize: getFontSize("xs"),
              marginTop: 2,
            }}
          >
            {t("liveBroadcast")}
        </Text>
        </View>

        <TouchableOpacity
          onPress={handleMinimize}
          style={{
            paddingHorizontal: 10,
            paddingVertical: 6,
            borderRadius: 16,
            backgroundColor: colors.primary,
          }}
        >
          <Text
            style={{
              color: "#fff",
              fontSize: getFontSize("xs"),
              fontWeight: "600",
            }}
          >
            {t("minimize")}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Station selector */}
      <View
        style={{
          flexDirection: "row",
          paddingHorizontal: 16,
          paddingTop: 12,
          paddingBottom: 4,
          backgroundColor: colors.screen,
        }}
      >
        <TouchableOpacity
          onPress={() => setStation("radio")}
          activeOpacity={0.9}
          style={{
            flex: 1,
            marginRight: 8,
            borderRadius: 999,
            paddingVertical: 10,
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "center",
            backgroundColor:
              station === "radio" ? colors.primary : colors.card,
            borderWidth: 1,
            borderColor:
              station === "radio" ? colors.primary : colors.border,
          }}
        >
          <Ionicons
            name="radio-outline"
            size={18}
            color={station === "radio" ? "#fff" : colors.text}
          />
          <Text
            style={{
              marginLeft: 8,
              color: station === "radio" ? "#fff" : colors.text,
              fontWeight: "600",
              fontSize: getFontSize("sm"),
            }}
          >
            {t("radioLive")}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => setStation("tv")}
          activeOpacity={0.9}
          style={{
            flex: 1,
            marginLeft: 8,
            borderRadius: 999,
            paddingVertical: 10,
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: station === "tv" ? colors.primary : colors.card,
            borderWidth: 1,
            borderColor: station === "tv" ? colors.primary : colors.border,
          }}
        >
          <Ionicons
            name="tv-outline"
            size={18}
            color={station === "tv" ? "#fff" : colors.text}
          />
          <Text
            style={{
              marginLeft: 8,
              color: station === "tv" ? "#fff" : colors.text,
              fontWeight: "600",
              fontSize: getFontSize("sm"),
            }}
          >
            {t("tvLive")}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Player + description */}
      <View style={{ flex: 1, paddingHorizontal: 16, paddingTop: 8 }}>
        <View
          style={{
            height: playerHeight,
            borderRadius: 24,
            backgroundColor: "#000",
            borderWidth: 1,
            borderColor: colors.border,
            overflow: "hidden",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          {loading ? (
            <View
              style={{ alignItems: "center", justifyContent: "center" }}
            >
              <ActivityIndicator size="large" color={colors.primary} />
              <Text
                style={{
                  color: "#fff",
                  marginTop: 16,
                  fontWeight: "600",
                  fontSize: getFontSize("md"),
                }}
              >
                {t("loadingLiveStream")}
              </Text>
            </View>
          ) : activeVideoId ? (
            <YoutubePlayer
              height={playerHeight}
              play={playing}
              videoId={activeVideoId}
              onChangeState={(state: string) => {
                if (state === "ended") {
                  setPlaying(false);
                }
              }}
              onError={(error: string) => {
                console.error("YouTube player error:", error);
              }}
            />
          ) : (
            <View
              style={{ alignItems: "center", justifyContent: "center" }}
            >
              <Ionicons
                name="alert-circle-outline"
                size={64}
                color={colors.primary}
              />
              <Text
                style={{
                  color: "#fff",
                  marginTop: 16,
                  fontWeight: "600",
                  fontSize: getFontSize("md"),
                }}
              >
                {t("noLiveStream")}
              </Text>
              <Text
                style={{
                  color: "#FFFFFFB3",
                  marginTop: 8,
                  fontSize: getFontSize("sm"),
                  textAlign: "center",
                  paddingHorizontal: 32,
                }}
              >
                {t("noLiveStreamMessage")}
              </Text>
            </View>
          )}
        </View>

        <View style={{ marginTop: 16, paddingHorizontal: 4 }}>
          <Text
            style={{
              color: colors.text,
              fontWeight: "700",
              fontSize: getFontSize("md"),
            }}
          >
            {stationTitle}
          </Text>
          <Text
            style={{
              color: colors.muted,
              marginTop: 4,
              fontSize: getFontSize("sm"),
            }}
          >
            {stationSubtitle}
          </Text>
        </View>
      </View>
    </SafeAreaView>
  );
}