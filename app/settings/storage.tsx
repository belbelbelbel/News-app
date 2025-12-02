import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { Alert, ScrollView, StatusBar, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function StorageSettings() {
  const router = useRouter();

  const handleClearCache = () => {
    Alert.alert(
      "Clear Cache",
      "This will clear all cached data. Continue?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Clear",
          style: "destructive",
          onPress: () => {
            Alert.alert("Success", "Cache cleared successfully");
          }
        }
      ]
    );
  };

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      <StatusBar barStyle="dark-content" />
      
      <View className="px-4 py-4 bg-white shadow-sm flex-row items-center">
        <TouchableOpacity onPress={() => router.back()} className="mr-4">
          <Ionicons name="arrow-back" size={24} color="#333" />
        </TouchableOpacity>
        <View className="flex-row items-center flex-1">
          <View className="w-1 h-8 bg-red-600 mr-3 rounded-full" />
          <Text className="text-2xl font-bold text-gray-900">Storage</Text>
        </View>
      </View>

      <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
        <View className="px-4 py-6">
          <View className="bg-white rounded-2xl shadow-sm border border-gray-100 mb-4">
            <View className="px-4 py-4 border-b border-gray-100">
              <Text className="text-gray-500 text-sm mb-2">Cache Size</Text>
              <Text className="text-gray-900 text-2xl font-bold">125 MB</Text>
            </View>
            <View className="px-4 py-4">
              <Text className="text-gray-500 text-sm mb-2">Saved Articles</Text>
              <Text className="text-gray-900 text-2xl font-bold">24</Text>
            </View>
          </View>

          <TouchableOpacity
            onPress={handleClearCache}
            className="bg-red-600 rounded-2xl shadow-sm px-4 py-4 mb-4"
          >
            <View className="flex-row items-center justify-center">
              <Ionicons name="trash-outline" size={24} color="#FFFFFF" />
              <Text className="text-white text-base font-semibold ml-3">Clear Cache</Text>
            </View>
          </TouchableOpacity>

          <TouchableOpacity className="bg-white rounded-2xl shadow-sm border border-gray-100 px-4 py-4">
            <View className="flex-row items-center justify-between">
              <View className="flex-row items-center">
                <Ionicons name="cloud-download-outline" size={24} color="#DC2626" />
                <Text className="text-gray-900 text-base font-semibold ml-3">Download All Saved Articles</Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color="#9CA3AF" />
            </View>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

