import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { ScrollView, StatusBar, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function PrivacyPolicySettings() {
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
          <Text className="text-2xl font-bold text-gray-900">Privacy Policy</Text>
        </View>
      </View>

      <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
        <View className="px-4 py-6">
          <View className="bg-white rounded-2xl shadow-sm border border-gray-100">
            <View className="px-4 py-4">
              <Text className="text-gray-900 text-lg font-bold mb-4">Privacy Policy</Text>
              <Text className="text-gray-600 text-sm leading-6 mb-4">
                Last updated: November 6, 2024
              </Text>
              <Text className="text-gray-600 text-sm leading-6 mb-4">
                VOP ("we", "our", or "us") is committed to protecting your privacy. This Privacy
                Policy explains how we collect, use, and safeguard your information.
              </Text>
              <Text className="text-gray-600 text-sm leading-6 mb-4">
                <Text className="font-semibold">Information We Collect</Text>
                {"\n"}We collect information that you provide directly to us, including your name,
                email address, and preferences when you use our services.
              </Text>
              <Text className="text-gray-600 text-sm leading-6 mb-4">
                <Text className="font-semibold">How We Use Your Information</Text>
                {"\n"}We use the information we collect to provide, maintain, and improve our
                services, personalize your experience, and communicate with you.
              </Text>
              <Text className="text-gray-600 text-sm leading-6">
                <Text className="font-semibold">Data Security</Text>
                {"\n"}We implement appropriate security measures to protect your personal information
                against unauthorized access, alteration, disclosure, or destruction.
              </Text>
            </View>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

