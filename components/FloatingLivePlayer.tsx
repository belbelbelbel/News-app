import { useLive } from "@/contexts/LiveContext";
import { useTheme } from "@/contexts/ThemeContext";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useState } from "react";
import { Text, TouchableOpacity, View } from "react-native";
import YoutubePlayer from "react-native-youtube-iframe";

export default function FloatingLivePlayer() {
  const { colors, getFontSize } = useTheme();
  const { isLiveActive, mode, title, videoId, closeLive } = useLive();
  const router = useRouter();
  const [playing, setPlaying] = useState(true);

  if (!isLiveActive || mode !== "mini" || !videoId) return null;

  const playerWidth = 280;
  const playerHeight = 158; // 16:9 aspect ratio (280 * 9/16 = 157.5)

  return (
    <View
      pointerEvents="box-none"
      style={{
        position: "absolute",
        bottom: 88,
        right: 16,
        left: undefined,
        zIndex: 40
      }}
    >
      <TouchableOpacity
        activeOpacity={0.9}
        onPress={() => router.push("/live" as never)}
        style={{
          width: playerWidth,
          borderRadius: 16,
          backgroundColor: colors.card,
          shadowColor: "#000",
          shadowOpacity: 0.3,
          shadowRadius: 12,
          shadowOffset: { width: 0, height: 4 },
          elevation: 8,
          overflow: "hidden",
          borderWidth: 1,
          borderColor: colors.border
        }}
      >
        <View
          style={{
            width: playerWidth,
            height: playerHeight,
            backgroundColor: "#000"
          }}
        >
          <YoutubePlayer
            height={playerHeight}
            width={playerWidth}
            play={playing}
            videoId={videoId}
            onChangeState={(state: string) => {
              if (state === "ended") {
                setPlaying(false);
              }
            }}
            webViewStyle={{
              opacity: 0.99
            }}
          />
        </View>
        <View
          style={{
            paddingHorizontal: 10,
            paddingVertical: 8,
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            backgroundColor: colors.card
          }}
        >
          <View style={{ flex: 1, marginRight: 8 }}>
            <Text
              style={{
                color: colors.text,
                fontSize: getFontSize("xs"),
                fontWeight: "700"
              }}
              numberOfLines={1}
            >
              LIVE
            </Text>
            <Text
              style={{
                color: colors.muted,
                fontSize: getFontSize("xs")
              }}
              numberOfLines={1}
            >
              {title}
            </Text>
          </View>
          <TouchableOpacity 
            onPress={(e) => {
              e.stopPropagation();
              closeLive();
            }} 
            style={{ padding: 4 }}
          >
            <Ionicons name="close" size={16} color={colors.muted} />
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
    </View>
  );
}


