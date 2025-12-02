import { useTheme } from "@/contexts/ThemeContext";
import { deleteUserAccount, getUserAccount, UserAccount } from "@/utils/userStorage";
import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect, useRouter } from "expo-router";
import { useCallback, useState } from "react";
import { Alert, Image, ScrollView, StatusBar, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function AccountSettings() {
  const router = useRouter();
  const { colors, getFontSize, isDark } = useTheme();
  const [account, setAccount] = useState<UserAccount | null>(null);
  const [loading, setLoading] = useState(true);

  const handleBack = () => {
    try {
      router.back();
    } catch {
      router.replace("/(tabs)/setting");
    }
  };

  const handleNavigate = (path: string) => {
    try {
      router.push(path as any);
    } catch (err) {
      console.error("Error navigating:", err);
    }
  };

  const loadAccount = async () => {
    try {
      setLoading(true);
      const userAccount = await getUserAccount();
      setAccount(userAccount);
    } catch (error) {
      console.error("Error loading account:", error);
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadAccount();
    }, [])
  );

  const handleDeleteAccount = () => {
    Alert.alert(
      "Delete Account",
      "Are you sure you want to delete your account? This action cannot be undone.",
      [
        {
          text: "Cancel",
          style: "cancel"
        },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            try {
              const success = await deleteUserAccount();
              if (success) {
                Alert.alert("Success", "Account deleted successfully", [
                  {
                    text: "OK",
                    onPress: () => {
                      router.replace("/(tabs)/setting");
                    }
                  }
                ]);
              } else {
                Alert.alert("Error", "Failed to delete account. Please try again.");
              }
            } catch {
              Alert.alert("Error", "An error occurred. Please try again.");
            }
          }
        }
      ]
    );
  };

  if (loading) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: colors.screen }}>
        <StatusBar barStyle={isDark ? "light-content" : "dark-content"} />
        <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
          <Text style={{ color: colors.muted }}>Loading...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (!account) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: colors.screen }}>
        <StatusBar barStyle={isDark ? "light-content" : "dark-content"} />
        
        <View
          style={{
            paddingHorizontal: 16,
            paddingVertical: 16,
            backgroundColor: colors.card,
            shadowColor: "#000",
            shadowOffset: { width: 0, height: 3 },
            shadowOpacity: 0.05,
            shadowRadius: 6,
            elevation: 2
          }}
        >
          <View style={{ flexDirection: "row", alignItems: "center" }}>
            <TouchableOpacity onPress={handleBack} style={{ marginRight: 16 }}>
              <Ionicons name="arrow-back" size={24} color={colors.text} />
            </TouchableOpacity>
            <View style={{ flexDirection: "row", alignItems: "center", flex: 1 }}>
              <View style={{ width: 4, height: 32, backgroundColor: colors.primary, borderRadius: 4, marginRight: 12 }} />
              <Text style={{ color: colors.text, fontSize: getFontSize("xl"), fontWeight: "700" }}>Account Settings</Text>
            </View>
          </View>
        </View>

        <View style={{ flex: 1, alignItems: "center", justifyContent: "center", paddingHorizontal: 16 }}>
          <Ionicons name="person-outline" size={64} color={colors.muted} />
          <Text style={{ color: colors.text, fontSize: getFontSize("lg"), fontWeight: "700", marginTop: 16, marginBottom: 8 }}>
            No Account Found
          </Text>
          <Text style={{ color: colors.muted, textAlign: "center", marginBottom: 24, fontSize: getFontSize("md") }}>
            You don&apos;t have an account yet. Please create one to access account settings.
          </Text>
          <TouchableOpacity
            onPress={() => handleNavigate("/settings/create-account")}
            style={{
              backgroundColor: colors.primary,
              borderRadius: 24,
              paddingHorizontal: 24,
              paddingVertical: 16,
              shadowColor: colors.primary,
              shadowOpacity: 0.4,
              shadowRadius: 12,
              shadowOffset: { width: 0, height: 6 },
              elevation: 4
            }}
          >
            <Text style={{ color: "#FFFFFF", fontSize: getFontSize("md"), fontWeight: "600" }}>Create Account</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.screen }}>
      <StatusBar barStyle={isDark ? "light-content" : "dark-content"} />
      
      <View
        style={{
          paddingHorizontal: 16,
          paddingVertical: 16,
          backgroundColor: colors.card,
          shadowColor: "#000",
          shadowOffset: { width: 0, height: 3 },
          shadowOpacity: 0.05,
          shadowRadius: 6,
          elevation: 2
        }}
      >
        <View style={{ flexDirection: "row", alignItems: "center" }}>
          <TouchableOpacity onPress={handleBack} style={{ marginRight: 16 }}>
            <Ionicons name="arrow-back" size={24} color={colors.text} />
          </TouchableOpacity>
          <View style={{ flexDirection: "row", alignItems: "center", flex: 1 }}>
            <View style={{ width: 4, height: 32, backgroundColor: colors.primary, borderRadius: 4, marginRight: 12 }} />
            <Text style={{ color: colors.text, fontSize: getFontSize("xl"), fontWeight: "700" }}>Account Settings</Text>
          </View>
        </View>
      </View>

      <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 40 }}>
        <View style={{ paddingHorizontal: 16, paddingVertical: 24 }}>
          <View style={{ alignItems: "center", marginBottom: 24 }}>
            {account.profilePicture ? (
              <Image
                source={{ uri: account.profilePicture }}
                style={{
                  width: 96,
                  height: 96,
                  borderRadius: 48,
                  marginBottom: 16
                }}
              />
            ) : (
              <View
                style={{
                  width: 96,
                  height: 96,
                  borderRadius: 48,
                  backgroundColor: "rgba(255, 102, 0, 0.15)",
                  alignItems: "center",
                  justifyContent: "center",
                  marginBottom: 16
                }}
              >
                <Ionicons name="person" size={48} color={colors.primary} />
              </View>
            )}
            <Text style={{ color: colors.text, fontSize: getFontSize("lg"), fontWeight: "700" }}>{account.fullName}</Text>
            <Text style={{ color: colors.muted, fontSize: getFontSize("sm"), marginTop: 4 }}>{account.email}</Text>
          </View>

          <View
            style={{
              backgroundColor: colors.card,
              borderRadius: 24,
              borderWidth: 1,
              borderColor: colors.border,
              marginBottom: 16,
              shadowColor: "#000",
              shadowOpacity: 0.05,
              shadowRadius: 8,
              shadowOffset: { width: 0, height: 4 },
              elevation: 2
            }}
          >
            <View style={{ paddingHorizontal: 16, paddingVertical: 16, borderBottomWidth: 1, borderBottomColor: colors.border }}>
              <Text style={{ color: colors.muted, fontSize: getFontSize("sm"), marginBottom: 8 }}>Full Name</Text>
              <Text style={{ color: colors.text, fontSize: getFontSize("md"), fontWeight: "600" }}>{account.fullName}</Text>
            </View>
            <View style={{ paddingHorizontal: 16, paddingVertical: 16, borderBottomWidth: 1, borderBottomColor: colors.border }}>
              <Text style={{ color: colors.muted, fontSize: getFontSize("sm"), marginBottom: 8 }}>Email</Text>
              <Text style={{ color: colors.text, fontSize: getFontSize("md"), fontWeight: "600" }}>{account.email}</Text>
            </View>
            <View style={{ paddingHorizontal: 16, paddingVertical: 16 }}>
              <Text style={{ color: colors.muted, fontSize: getFontSize("sm"), marginBottom: 8 }}>Phone Number</Text>
              <Text style={{ color: colors.text, fontSize: getFontSize("md"), fontWeight: "600" }}>
                {account.phoneNumber || "Not provided"}
              </Text>
            </View>
          </View>

          <TouchableOpacity
            onPress={() => handleNavigate("/settings/edit-account")}
            style={{
              backgroundColor: colors.card,
              borderRadius: 24,
              borderWidth: 1,
              borderColor: colors.border,
              paddingHorizontal: 16,
              paddingVertical: 16,
              marginBottom: 16,
              shadowColor: "#000",
              shadowOpacity: 0.05,
              shadowRadius: 8,
              shadowOffset: { width: 0, height: 4 },
              elevation: 2
            }}
          >
            <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
              <View style={{ flexDirection: "row", alignItems: "center" }}>
                <Ionicons name="create-outline" size={24} color={colors.primary} />
                <Text style={{ color: colors.text, fontSize: getFontSize("md"), fontWeight: "600", marginLeft: 12 }}>
                  Edit Account
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color={colors.muted} />
            </View>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={handleDeleteAccount}
            style={{
              backgroundColor: colors.card,
              borderRadius: 24,
              borderWidth: 1,
              borderColor: colors.primary,
              paddingHorizontal: 16,
              paddingVertical: 16,
              shadowColor: "#000",
              shadowOpacity: 0.05,
              shadowRadius: 8,
              shadowOffset: { width: 0, height: 4 },
              elevation: 2
            }}
          >
            <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
              <View style={{ flexDirection: "row", alignItems: "center" }}>
                <Ionicons name="trash-outline" size={24} color={colors.primary} />
                <Text style={{ color: colors.primary, fontSize: getFontSize("md"), fontWeight: "600", marginLeft: 12 }}>
                  Delete Account
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color={colors.muted} />
            </View>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
