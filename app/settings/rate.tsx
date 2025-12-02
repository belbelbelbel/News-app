import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useState } from "react";
import { ScrollView, StatusBar, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function RateSettings() {
  const router = useRouter();
  const [rating, setRating] = useState(0);

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      <StatusBar barStyle="dark-content" />
      
      <View className="px-4 py-4 bg-white shadow-sm flex-row items-center">
        <TouchableOpacity onPress={() => router.back()} className="mr-4">
          <Ionicons name="arrow-back" size={24} color="#333" />
        </TouchableOpacity>
        <View className="flex-row items-center flex-1">
          <View className="w-1 h-8 bg-red-600 mr-3 rounded-full" />
          <Text className="text-2xl font-bold text-gray-900">Rate App</Text>
        </View>
      </View>

      <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
        <View className="px-4 py-6">
          <View className="items-center mb-6">
            <View className="w-24 h-24 bg-red-100 rounded-full items-center justify-center mb-4">
              <Ionicons name="star" size={48} color="#DC2626" />
            </View>
            <Text className="text-xl font-bold text-gray-900 mb-2">Rate VOP</Text>
            <Text className="text-gray-500 text-sm text-center">
              Your feedback helps us improve
            </Text>
          </View>

          <View className="bg-white rounded-2xl shadow-sm border border-gray-100 mb-4">
            <View className="px-4 py-6">
              <Text className="text-gray-900 text-base font-semibold mb-4 text-center">
                How would you rate your experience?
              </Text>
              <View className="flex-row justify-center">
                {[1, 2, 3, 4, 5].map((star) => (
                  <TouchableOpacity
                    key={star}
                    onPress={() => setRating(star)}
                    className="mx-2"
                  >
                    <Ionicons
                      name={star <= rating ? "star" : "star-outline"}
                      size={40}
                      color={star <= rating ? "#FBBF24" : "#D1D5DB"}
                    />
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          </View>

          <TouchableOpacity className="bg-red-600 rounded-2xl shadow-sm px-4 py-4">
            <View className="flex-row items-center justify-center">
              <Ionicons name="star" size={24} color="#FFFFFF" />
              <Text className="text-white text-base font-semibold ml-3">Submit Rating</Text>
            </View>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

