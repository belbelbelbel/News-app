import { useTheme } from "@/contexts/ThemeContext";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { ScrollView, StatusBar, Switch, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function AppearanceSettings() {
  const router = useRouter();
  const { theme, changeTheme, fontSize, changeFontSize, colors, getFontSize, isDark } = useTheme();

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.screen }}>
      <StatusBar barStyle={isDark ? "light-content" : "dark-content"} />
      
      <View
        className="px-4 py-4 shadow-sm flex-row items-center"
        style={{ backgroundColor: colors.card }}
      >
        <TouchableOpacity onPress={() => router.back()} className="mr-4">
          <Ionicons name="arrow-back" size={24} color={colors.text} />
        </TouchableOpacity>
        <View className="flex-row items-center flex-1">
          <View className="w-1 h-8 bg-red-600 mr-3 rounded-full" />
          <Text
            className="text-2xl font-bold"
            style={{ color: colors.text, fontSize: getFontSize("xl") }}
          >
            Appearance
          </Text>
        </View>
      </View>

      <ScrollView className="flex-1" showsVerticalScrollIndicator={false} contentContainerStyle={{ padding: 16 }}>
        <View
          className="rounded-2xl shadow-sm border mb-4"
          style={{ backgroundColor: colors.card, borderColor: colors.border }}
        >
            <View
              className="px-4 py-4 border-b flex-row items-center justify-between"
              style={{ borderColor: colors.border }}
            >
              <View className="flex-1">
                <Text
                  className="text-base font-semibold"
                  style={{ color: colors.text, fontSize: getFontSize("lg") }}
                >
                  Dark Mode
                </Text>
                <Text
                  className="text-sm mt-1"
                  style={{ color: colors.muted, fontSize: getFontSize("sm") }}
                >
                  Switch to dark theme
                </Text>
              </View>
              <Switch
                value={theme === "dark"}
                onValueChange={(value) => changeTheme(value ? "dark" : "light")}
                trackColor={{ false: "#E5E7EB", true: "#DC2626" }}
                thumbColor="#FFFFFF"
              />
            </View>
            <View className="px-4 py-4">
              <Text
                className="text-base font-semibold mb-3"
                style={{ color: colors.text, fontSize: getFontSize("lg") }}
              >
                Font Size
              </Text>
              <View className="flex-row">
                {(["small", "medium", "large"] as const).map((sizeOption, index) => (
                  <TouchableOpacity
                    key={sizeOption}
                    onPress={() => changeFontSize(sizeOption)}
                    className={`flex-1 py-3 rounded-xl ${index !== 2 ? "mr-2" : ""}`}
                    style={{
                      backgroundColor: fontSize === sizeOption ? "#DC2626" : colors.border,
                    }}
                  >
                    <Text
                      className="text-center font-semibold uppercase"
                      style={{
                        color: fontSize === sizeOption ? "#FFFFFF" : colors.text,
                        fontSize: getFontSize("md"),
                      }}
                    >
                      {sizeOption}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          </View>
      </ScrollView>
    </SafeAreaView>
  );
}

