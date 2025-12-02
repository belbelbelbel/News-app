import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useState } from "react";
import { ScrollView, StatusBar, Switch, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function PrivacySettings() {
  const router = useRouter();
  const [analyticsEnabled, setAnalyticsEnabled] = useState(true);
  const [personalizedAds, setPersonalizedAds] = useState(false);

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      <StatusBar barStyle="dark-content" />
      
      <View className="px-4 py-4 bg-white shadow-sm flex-row items-center">
        <TouchableOpacity onPress={() => router.back()} className="mr-4">
          <Ionicons name="arrow-back" size={24} color="#333" />
        </TouchableOpacity>
        <View className="flex-row items-center flex-1">
          <View className="w-1 h-8 bg-red-600 mr-3 rounded-full" />
          <Text className="text-2xl font-bold text-gray-900">Privacy & Security</Text>
        </View>
      </View>

      <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
        <View className="px-4 py-6">
          <View className="bg-white rounded-2xl shadow-sm border border-gray-100 mb-4">
            <View className="px-4 py-4 border-b border-gray-100 flex-row items-center justify-between">
              <View className="flex-1">
                <Text className="text-gray-900 text-base font-semibold">Analytics</Text>
                <Text className="text-gray-500 text-sm mt-1">Help improve the app</Text>
              </View>
              <Switch
                value={analyticsEnabled}
                onValueChange={setAnalyticsEnabled}
                trackColor={{ false: "#E5E7EB", true: "#DC2626" }}
                thumbColor="#FFFFFF"
              />
            </View>
            <View className="px-4 py-4 flex-row items-center justify-between">
              <View className="flex-1">
                <Text className="text-gray-900 text-base font-semibold">Personalized Ads</Text>
                <Text className="text-gray-500 text-sm mt-1">Show relevant advertisements</Text>
              </View>
              <Switch
                value={personalizedAds}
                onValueChange={setPersonalizedAds}
                trackColor={{ false: "#E5E7EB", true: "#DC2626" }}
                thumbColor="#FFFFFF"
              />
            </View>
          </View>

          <TouchableOpacity className="bg-white rounded-2xl shadow-sm border border-gray-100 px-4 py-4 mb-4">
            <View className="flex-row items-center justify-between">
              <View className="flex-row items-center">
                <Ionicons name="lock-closed-outline" size={24} color="#DC2626" />
                <Text className="text-gray-900 text-base font-semibold ml-3">Data Privacy</Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color="#9CA3AF" />
            </View>
          </TouchableOpacity>

          <TouchableOpacity className="bg-white rounded-2xl shadow-sm border border-gray-100 px-4 py-4">
            <View className="flex-row items-center justify-between">
              <View className="flex-row items-center">
                <Ionicons name="download-outline" size={24} color="#DC2626" />
                <Text className="text-gray-900 text-base font-semibold ml-3">Download My Data</Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color="#9CA3AF" />
            </View>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

