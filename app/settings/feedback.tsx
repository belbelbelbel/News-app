import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useState } from "react";
import { Alert, ScrollView, StatusBar, Text, TextInput, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function FeedbackSettings() {
  const router = useRouter();
  const [feedback, setFeedback] = useState("");

  const handleSubmit = () => {
    if (feedback.trim()) {
      Alert.alert("Thank You", "Your feedback has been submitted!");
      setFeedback("");
    } else {
      Alert.alert("Error", "Please enter your feedback");
    }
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
          <Text className="text-2xl font-bold text-gray-900">Send Feedback</Text>
        </View>
      </View>

      <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
        <View className="px-4 py-6">
          <Text className="text-gray-900 text-base font-semibold mb-3">
            We'd love to hear your thoughts!
          </Text>
          <Text className="text-gray-500 text-sm mb-4">
            Share your feedback, suggestions, or report any issues you've encountered.
          </Text>

          <View className="bg-white rounded-2xl shadow-sm border border-gray-100 mb-4">
            <TextInput
              className="px-4 py-4 text-gray-900 text-base min-h-[200px]"
              placeholder="Enter your feedback here..."
              placeholderTextColor="#9CA3AF"
              value={feedback}
              onChangeText={setFeedback}
              multiline
              textAlignVertical="top"
            />
          </View>

          <TouchableOpacity
            onPress={handleSubmit}
            className="bg-red-600 rounded-2xl shadow-sm px-4 py-4"
          >
            <View className="flex-row items-center justify-center">
              <Ionicons name="send-outline" size={24} color="#FFFFFF" />
              <Text className="text-white text-base font-semibold ml-3">Submit Feedback</Text>
            </View>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

