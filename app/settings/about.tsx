import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { Image, ScrollView, StatusBar, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function AboutSettings() {
  const router = useRouter();
  const brandLogo = require("@/assets/images/vop.png");
  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      <StatusBar barStyle="dark-content" />
      
      <View className="px-4 py-4 bg-white shadow-sm flex-row items-center">
        <TouchableOpacity onPress={() => router.back()} className="mr-4">
         
          <Ionicons name="arrow-back" size={24} color="#333" />
        </TouchableOpacity>
        <View className="flex-row items-center flex-1">
          <View className="w-1 h-8 bg-red-600 mr-3 rounded-full" />
          <Text className="text-2xl font-bold text-gray-900">About VOP</Text>
        </View>
      </View>

      <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
        <View className="px-4 py-6">
          <View className="items-center mb-6">
            <View className="w-24 h-24 bg-red-100 rounded-full items-center justify-center mb-4">
            <Image source={brandLogo} style={{ width: 140, height: 60, resizeMode: "contain", marginBottom: 6 , borderRadius: 100}} />
              {/* <Ionicons name="megaphone" size={48} color="#DC2626" /> */}
            </View>
            <Text className="text-2xl font-bold text-gray-900 mb-2">VOP</Text>
            <Text className="text-gray-500 text-base mb-1">Voice of the People</Text>
            <Text className="text-gray-500 text-sm">Version 1.0.0</Text>
          </View>

          <View className="bg-white rounded-2xl shadow-sm border border-gray-100 mb-4">
            <View className="px-4 py-4">
              <Text className="text-gray-900 text-base font-semibold mb-3">About</Text>
              <Text className="text-gray-600 text-sm leading-6">
                VOP (Voice of the People) is your trusted source for the latest news and updates
                from around the world. Stay informed with breaking news, in-depth articles, and
                personalized content tailored to your interests.
              </Text>
            </View>
          </View>

          <View className="bg-white rounded-2xl shadow-sm border border-gray-100 mb-4">
            <View className="px-4 py-4 border-b border-gray-100">
              <Text className="text-gray-500 text-sm mb-2">Version</Text>
              <Text className="text-gray-900 text-base font-semibold">1.0.0</Text>
            </View>
            <View className="px-4 py-4 border-b border-gray-100">
              <Text className="text-gray-500 text-sm mb-2">Build</Text>
              <Text className="text-gray-900 text-base font-semibold">2025.11.27</Text>
            </View>
            <View className="px-4 py-4">
              <Text className="text-gray-500 text-sm mb-2">Copyright</Text>
              <Text className="text-gray-900 text-base font-semibold">© 2025 VOP. All rights reserved.</Text>
            </View>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

