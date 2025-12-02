import { ThemedText } from "@/components/Themed";
import { LanguageCode } from "@/constants/translations";
import { useLanguage } from "@/contexts/LanguageContext";
import { useTheme } from "@/contexts/ThemeContext";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { ScrollView, StatusBar, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const languages: { code: LanguageCode; name: string; native: string }[] = [
  { code: "en", name: "English", native: "English" },
  { code: "ig", name: "Igbo", native: "Asụsụ Igbo" },
  { code: "ha", name: "Hausa", native: "Harshen Hausa" },
  { code: "yo", name: "Yoruba", native: "Èdè Yorùbá" },
];

export default function LanguageSettings() {
  const router = useRouter();
  const { language, changeLanguage, t } = useLanguage();
  const { colors, isDark } = useTheme();
  const [selectedLanguage, setSelectedLanguage] = useState<LanguageCode>(language);

  useEffect(() => {
    setSelectedLanguage(language);
  }, [language]);

  const handleSelect = async (lang: LanguageCode) => {
    setSelectedLanguage(lang);
    await changeLanguage(lang);
  };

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
          <ThemedText level="xl" className="font-bold">
            {t("languageTitle")}
          </ThemedText>
        </View>
      </View>

      <ScrollView className="flex-1" showsVerticalScrollIndicator={false} contentContainerStyle={{ padding: 16 }}>
        <View>
          <ThemedText muted level="sm" className="mb-4">
            {t("languageSubtitle")}
          </ThemedText>
          <View
            className="rounded-2xl shadow-sm border"
            style={{ backgroundColor: colors.card, borderColor: colors.border }}
          >
            {languages.map((lang, index) => (
              <TouchableOpacity
                key={lang.code}
                onPress={() => handleSelect(lang.code)}
                className={`px-4 py-4 ${
                  index !== languages.length - 1 ? "border-b border-gray-100" : ""
                } flex-row items-center justify-between`}
                style={{
                  borderColor: colors.border,
                  backgroundColor: selectedLanguage === lang.code ? (isDark ? "#1F2937" : "#FFF5F5") : colors.card
                }}
              >
                <View className="flex-1">
                  <ThemedText level="md" className="font-semibold">
                    {lang.name}
                  </ThemedText>
                  <ThemedText muted level="sm" className="mt-1">
                    {lang.native}
                  </ThemedText>
                </View>
                {selectedLanguage === lang.code && (
                  <Ionicons name="checkmark-circle" size={24} color="#DC2626" />
                )}
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

