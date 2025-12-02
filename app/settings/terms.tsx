import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { ScrollView, StatusBar, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function TermsSettings() {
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
          <Text className="text-2xl font-bold text-gray-900">Terms of Service</Text>
        </View>
      </View>

      <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
        <View className="px-4 py-6">
          <View className="bg-white rounded-2xl shadow-sm border border-gray-100">
            <View className="px-4 py-4">
              <Text className="text-gray-900 text-lg font-bold mb-4">Terms of Service</Text>
              <Text className="text-gray-600 text-sm leading-6 mb-4">
                Last updated: November 6, 2024
              </Text>
              <Text className="text-gray-600 text-sm leading-6 mb-4">
                Welcome to VOP (Voice of the People). By using our app, you agree to be bound by
                these Terms of Service.
              </Text>
              <Text className="text-gray-600 text-sm leading-6 mb-4">
                <Text className="font-semibold">1. Acceptance of Terms</Text>
                {"\n"}By accessing and using VOP, you accept and agree to be bound by the terms
                and provision of this agreement.
              </Text>
              <Text className="text-gray-600 text-sm leading-6 mb-4">
                <Text className="font-semibold">2. Use License</Text>
                {"\n"}Permission is granted to temporarily use VOP for personal, non-commercial
                transitory viewing only.
              </Text>
              <Text className="text-gray-600 text-sm leading-6">
                <Text className="font-semibold">3. Disclaimer</Text>
                {"\n"}The materials on VOP are provided on an 'as is' basis. VOP makes no warranties,
                expressed or implied, and hereby disclaims and negates all other warranties.
              </Text>
            </View>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

