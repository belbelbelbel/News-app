import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { ScrollView, StatusBar, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const faqs = [
  { question: "How do I save articles?", answer: "Tap the bookmark icon on any article to save it." },
  { question: "How do I search for news?", answer: "Use the Discover tab to search by category, country, or keywords." },
  { question: "Can I customize my feed?", answer: "Yes! Go to Settings > Preferences to customize your experience." },
];

export default function HelpSettings() {
  const router = useRouter();

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      <StatusBar barStyle="dark-content" />
      
      <View className="px-4 py-4 bg-white shadow-sm flex-row items-center">
        <TouchableOpacity onPress={() => router.back()} className="mr-4">
          <Ionicons name="arrow-back" size={24} color="#333" />
        </TouchableOpacity>
        <View className="flex-row items-center flex-1">
          <View className="w-1 h-8 bg-red-600 mr-3 rounded-full" />
          <Text className="text-2xl font-bold text-gray-900">Help & Support</Text>
        </View>
      </View>

      <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
        <View className="px-4 py-6">
          <View className="bg-white rounded-2xl shadow-sm border border-gray-100 mb-4">
            <View className="px-4 py-4 border-b border-gray-100">
              <Text className="text-gray-900 text-lg font-bold mb-3">Frequently Asked Questions</Text>
            </View>
            {faqs.map((faq, index) => (
              <View key={index} className={`px-4 py-4 ${index !== faqs.length - 1 ? "border-b border-gray-100" : ""}`}>
                <Text className="text-gray-900 text-base font-semibold mb-2">{faq.question}</Text>
                <Text className="text-gray-500 text-sm">{faq.answer}</Text>
              </View>
            ))}
          </View>

          <TouchableOpacity className="bg-white rounded-2xl shadow-sm border border-gray-100 px-4 py-4 mb-4">
            <View className="flex-row items-center justify-between">
              <View className="flex-row items-center">
                <Ionicons name="mail-outline" size={24} color="#DC2626" />
                <Text className="text-gray-900 text-base font-semibold ml-3">Contact Support</Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color="#9CA3AF" />
            </View>
          </TouchableOpacity>

          <TouchableOpacity className="bg-white rounded-2xl shadow-sm border border-gray-100 px-4 py-4">
            <View className="flex-row items-center justify-between">
              <View className="flex-row items-center">
                <Ionicons name="document-text-outline" size={24} color="#DC2626" />
                <Text className="text-gray-900 text-base font-semibold ml-3">User Guide</Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color="#9CA3AF" />
            </View>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

