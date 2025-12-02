import SearchBar from "@/components/SearchBar";
import { useLanguage } from "@/contexts/LanguageContext";
import { useTheme } from "@/contexts/ThemeContext";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useState } from "react";
import { StatusBar, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function SearchScreen() {
  const { colors, getFontSize, isDark } = useTheme();
  const { t } = useLanguage();
  const router = useRouter();
  const [query, setQuery] = useState("");

  const handleSearch = () => {
    if (!query.trim()) return;
    router.push({
      pathname: "/results",
      params: { query: query.trim(), categories: JSON.stringify([]), countries: JSON.stringify([]) }
    });
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.screen }}>
      <StatusBar barStyle={isDark ? "light-content" : "dark-content"} />
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          paddingHorizontal: 16,
          paddingVertical: 12
        }}
      >
        <TouchableOpacity onPress={() => router.back()} style={{ padding: 8 }}>
          <Ionicons name="chevron-back" size={22} color={colors.text} />
        </TouchableOpacity>
        <Text style={{ color: colors.text, fontSize: getFontSize("lg"), fontWeight: "700" }}>{t("searchNews")}</Text>
        <TouchableOpacity onPress={() => setQuery("")} style={{ padding: 8 }}>
          <Ionicons name="close" size={22} color={colors.muted} />
        </TouchableOpacity>
      </View>

      <View style={{ paddingHorizontal: 16, paddingVertical: 8 }}>
        <SearchBar
          value={query}
          onChangeText={setQuery}
          onSubmit={handleSearch}
          placeholder="Search news, shows, videos"
        />
      </View>

      <View
        style={{
          flex: 1,
          alignItems: "center",
          justifyContent: "center",
          paddingHorizontal: 32
        }}
      >
        <View
          style={{
            width: 120,
            height: 120,
            borderRadius: 60,
            backgroundColor: "rgba(255, 102, 0, 0.15)",
            alignItems: "center",
            justifyContent: "center"
          }}
        >
          <Ionicons name="search" size={48} color={colors.primary} />
        </View>
        <Text
          style={{
            color: colors.text,
            fontSize: getFontSize("lg"),
            fontWeight: "700",
            marginTop: 24
          }}
        >
          {t("searchForNews")}
        </Text>
        <Text
          style={{
            color: colors.muted,
            textAlign: "center",
            marginTop: 8,
            fontSize: getFontSize("sm")
          }}
        >
          {t("searchPlaceholderText")}
        </Text>
      </View>
    </SafeAreaView>
  );
}

