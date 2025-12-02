import { getUserAccount, updateUserAccount, UserAccount } from "@/utils/userStorage";
import { Ionicons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { Alert, Image, ScrollView, StatusBar, Text, TextInput, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function EditAccount() {
  const router = useRouter();
  const [account, setAccount] = useState<UserAccount | null>(null);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [profilePicture, setProfilePicture] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);

  const handleBack = () => {
    try {
      router.back();
    } catch (error) {
      router.replace("/settings/account");
    }
  };

  useEffect(() => {
    loadAccount();
  }, []);

  const loadAccount = async () => {
    try {
      const userAccount = await getUserAccount();
      if (userAccount) {
        setAccount(userAccount);
        setFullName(userAccount.fullName);
        setEmail(userAccount.email);
        setPhoneNumber(userAccount.phoneNumber || "");
        setProfilePicture(userAccount.profilePicture || null);
      }
    } catch (error) {
      console.error("Error loading account:", error);
    } finally {
      setInitialLoading(false);
    }
  };

  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission Denied', 'We need camera roll permissions to set your profile picture.');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (!result.canceled && result.assets[0]) {
      setProfilePicture(result.assets[0].uri);
    }
  };

  const handleSave = async () => {
    if (!fullName.trim() || !email.trim()) {
      Alert.alert("Error", "Please fill in all required fields (Full Name and Email)");
      return;
    }

    // Basic email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      Alert.alert("Error", "Please enter a valid email address");
      return;
    }

    setLoading(true);
    try {
      const success = await updateUserAccount({
        fullName: fullName.trim(),
        email: email.trim(),
        phoneNumber: phoneNumber.trim() || undefined,
        profilePicture: profilePicture || undefined,
      });

      if (success) {
        Alert.alert("Success", "Account updated successfully!", [
          { text: "OK", onPress: handleBack }
        ]);
      } else {
        Alert.alert("Error", "Failed to update account. Please try again.");
      }
    } catch (error) {
      Alert.alert("Error", "An error occurred. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (initialLoading) {
    return (
      <SafeAreaView className="flex-1 bg-gray-50">
        <StatusBar barStyle="dark-content" />
        <View className="flex-1 items-center justify-center">
          <Text className="text-gray-500">Loading...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      <StatusBar barStyle="dark-content" />
      
      <View className="px-4 py-4 bg-white shadow-sm flex-row items-center">
        <TouchableOpacity onPress={handleBack} className="mr-4">
          <Ionicons name="arrow-back" size={24} color="#333" />
        </TouchableOpacity>
        <View className="flex-row items-center flex-1">
          <View className="w-1 h-8 bg-red-600 mr-3 rounded-full" />
          <Text className="text-2xl font-bold text-gray-900">Edit Account</Text>
        </View>
      </View>

      <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
        <View className="px-4 py-6">
          {/* Profile Picture */}
          <View className="items-center mb-6">
            <TouchableOpacity onPress={pickImage} activeOpacity={0.8}>
              {profilePicture ? (
                <View className="relative">
                  <Image
                    source={{ uri: profilePicture }}
                    className="w-32 h-32 rounded-full"
                    style={{ width: 128, height: 128 }}
                  />
                  <View className="absolute bottom-0 right-0 bg-red-600 rounded-full p-2 border-4 border-white">
                    <Ionicons name="camera" size={20} color="#FFFFFF" />
                  </View>
                </View>
              ) : (
                <View className="w-32 h-32 bg-red-100 rounded-full items-center justify-center border-4 border-red-200">
                  <Ionicons name="person" size={64} color="#DC2626" />
                  <View className="absolute bottom-0 right-0 bg-red-600 rounded-full p-2 border-4 border-white">
                    <Ionicons name="camera" size={20} color="#FFFFFF" />
                  </View>
                </View>
              )}
            </TouchableOpacity>
            <Text className="text-gray-500 text-sm mt-3">Tap to change profile picture</Text>
          </View>

          {/* Form */}
          <View className="bg-white rounded-2xl shadow-sm border border-gray-100 mb-4">
            <View className="px-4 py-4 border-b border-gray-100">
              <Text className="text-gray-500 text-sm mb-2">Full Name *</Text>
              <TextInput
                className="text-gray-900 text-base"
                placeholder="Enter your full name"
                placeholderTextColor="#9CA3AF"
                value={fullName}
                onChangeText={setFullName}
              />
            </View>
            <View className="px-4 py-4 border-b border-gray-100">
              <Text className="text-gray-500 text-sm mb-2">Email *</Text>
              <TextInput
                className="text-gray-900 text-base"
                placeholder="Enter your email"
                placeholderTextColor="#9CA3AF"
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
              />
            </View>
            <View className="px-4 py-4">
              <Text className="text-gray-500 text-sm mb-2">Phone Number</Text>
              <TextInput
                className="text-gray-900 text-base"
                placeholder="Enter your phone number (optional)"
                placeholderTextColor="#9CA3AF"
                value={phoneNumber}
                onChangeText={setPhoneNumber}
                keyboardType="phone-pad"
              />
            </View>
          </View>

          <TouchableOpacity
            onPress={handleSave}
            disabled={loading}
            className="bg-red-600 rounded-2xl shadow-sm px-4 py-4"
            activeOpacity={0.8}
          >
            <View className="flex-row items-center justify-center">
              {loading ? (
                <Text className="text-white text-base font-semibold">Saving...</Text>
              ) : (
                <>
                  <Ionicons name="checkmark-circle-outline" size={24} color="#FFFFFF" />
                  <Text className="text-white text-base font-semibold ml-3">Save Changes</Text>
                </>
              )}
            </View>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

