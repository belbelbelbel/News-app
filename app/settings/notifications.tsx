import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useState } from "react";
import { ScrollView, StatusBar, Switch, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function NotificationsSettings() {
  const router = useRouter();
  const [pushEnabled, setPushEnabled] = useState(true);
  const [emailEnabled, setEmailEnabled] = useState(false);
  const [breakingNewsEnabled, setBreakingNewsEnabled] = useState(true);
  const [dailyDigestEnabled, setDailyDigestEnabled] = useState(true);

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      <StatusBar barStyle="dark-content" />
      
      <View className="px-4 py-4 bg-white shadow-sm flex-row items-center">
        <TouchableOpacity onPress={() => router.back()} className="mr-4">
          <Ionicons name="arrow-back" size={24} color="#333" />
        </TouchableOpacity>
        <View className="flex-row items-center flex-1">
          <View className="w-1 h-8 bg-red-600 mr-3 rounded-full" />
          <Text className="text-2xl font-bold text-gray-900">Notifications</Text>
        </View>
      </View>

      <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
        <View className="px-4 py-6">
          <View className="bg-white rounded-2xl shadow-sm border border-gray-100 mb-4">
            <View className="px-4 py-4 border-b border-gray-100 flex-row items-center justify-between">
              <View className="flex-1">
                <Text className="text-gray-900 text-base font-semibold">Push Notifications</Text>
                <Text className="text-gray-500 text-sm mt-1">Receive push notifications</Text>
              </View>
              <Switch
                value={pushEnabled}
                onValueChange={setPushEnabled}
                trackColor={{ false: "#E5E7EB", true: "#DC2626" }}
                thumbColor="#FFFFFF"
              />
            </View>
            <View className="px-4 py-4 border-b border-gray-100 flex-row items-center justify-between">
              <View className="flex-1">
                <Text className="text-gray-900 text-base font-semibold">Email Notifications</Text>
                <Text className="text-gray-500 text-sm mt-1">Receive email updates</Text>
              </View>
              <Switch
                value={emailEnabled}
                onValueChange={setEmailEnabled}
                trackColor={{ false: "#E5E7EB", true: "#DC2626" }}
                thumbColor="#FFFFFF"
              />
            </View>
            <View className="px-4 py-4 border-b border-gray-100 flex-row items-center justify-between">
              <View className="flex-1">
                <Text className="text-gray-900 text-base font-semibold">Breaking News</Text>
                <Text className="text-gray-500 text-sm mt-1">Get notified about breaking news</Text>
              </View>
              <Switch
                value={breakingNewsEnabled}
                onValueChange={setBreakingNewsEnabled}
                trackColor={{ false: "#E5E7EB", true: "#DC2626" }}
                thumbColor="#FFFFFF"
              />
            </View>
            <View className="px-4 py-4 flex-row items-center justify-between">
              <View className="flex-1">
                <Text className="text-gray-900 text-base font-semibold">Daily Digest</Text>
                <Text className="text-gray-500 text-sm mt-1">Receive daily news summary</Text>
              </View>
              <Switch
                value={dailyDigestEnabled}
                onValueChange={setDailyDigestEnabled}
                trackColor={{ false: "#E5E7EB", true: "#DC2626" }}
                thumbColor="#FFFFFF"
              />
            </View>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

