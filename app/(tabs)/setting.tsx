import { useLanguage } from "@/contexts/LanguageContext";
import { useTheme } from "@/contexts/ThemeContext";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useState } from "react";
import { Alert, Image, ScrollView, StatusBar, Switch, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

interface SettingItemProps {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  subtitle?: string;
  onPress?: () => void;
  rightComponent?: React.ReactNode;
  showChevron?: boolean;
}

function SettingItem({ 
  icon, 
  title, 
  subtitle, 
  onPress, 
  rightComponent, 
  showChevron = true 
}: SettingItemProps) {
  const { colors, getFontSize } = useTheme();
  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.7}
      style={{
        backgroundColor: colors.card,
        marginHorizontal: 16,
        marginBottom: 12,
        borderRadius: 24,
        borderWidth: 1,
        borderColor: colors.border,
        shadowColor: "#000",
        shadowOpacity: 0.05,
        shadowRadius: 8,
        shadowOffset: { width: 0, height: 4 },
        elevation: 2
      }}
    >
      <View style={{ flexDirection: "row", alignItems: "center", paddingHorizontal: 16, paddingVertical: 16 }}>
        <View
          style={{
            width: 48,
            height: 48,
            backgroundColor: "rgba(255, 102, 0, 0.12)",
            borderRadius: 16,
            alignItems: "center",
            justifyContent: "center",
            marginRight: 16
          }}
        >
          <Ionicons name={icon} size={24} color={colors.primary} />
        </View>
        
        <View style={{ flex: 1 }}>
          <Text style={{ color: colors.text, fontSize: getFontSize("md"), fontWeight: "600" }}>{title}</Text>
          {subtitle && <Text style={{ color: colors.muted, fontSize: getFontSize("sm"), marginTop: 4 }}>{subtitle}</Text>}
        </View>
        
        {rightComponent && <View style={{ marginLeft: 12 }}>{rightComponent}</View>}
        
        {showChevron && !rightComponent && <Ionicons name="chevron-forward" size={20} color={colors.muted} />}
      </View>
    </TouchableOpacity>
  );
}

export default function Tabsetting() {
  const router = useRouter();
  const { colors, getFontSize, isDark, theme, changeTheme } = useTheme();
  const { t } = useLanguage();
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [autoPlayEnabled, setAutoPlayEnabled] = useState(false);

  const brandLogo = require("@/assets/images/vop.png");

  const handleAccountPress = () => {
    router.push("/settings/account");
  };

  const handleNotificationsPress = () => {
    router.push("/settings/notifications");
  };

  const handleAppearancePress = () => {
    router.push("/settings/appearance");
  };

  const handleLanguagePress = () => {
    router.push("/settings/language");
  };

  const handlePrivacyPress = () => {
    router.push("/settings/privacy");
  };

  const handleStoragePress = () => {
    router.push("/settings/storage");
  };

  const handleHelpPress = () => {
    router.push("/settings/help");
  };

  const handleAboutPress = () => {
    router.push("/settings/about");
  };

  const handleFeedbackPress = () => {
    router.push("/settings/feedback");
  };

  // const handleRatePress = () => {
  //   router.push("/settings/rate");
  // };

  const handleTermsPress = () => {
    router.push("/settings/terms");
  };

  const handlePrivacyPolicyPress = () => {
    router.push("/settings/privacy-policy");
  };
 
  const handleLogout = async () => {
    Alert.alert(
      t("logOut"),
      t("logOutConfirm"),
      [
        {
          text: t("cancel"),
          style: "cancel"
        },
        {
          text: t("logOut"),
          style: "destructive",
          onPress: async () => {
            const { logout } = await import("@/utils/userStorage");
            await logout();
            router.replace("/");
          }
        }
      ]
    );
  };

  const renderSectionLabel = (text: string) => (
    <Text
      style={{
        color: colors.muted,
        fontSize: 12,
        fontWeight: "600",
        letterSpacing: 0.8,
        textTransform: "uppercase",
        paddingHorizontal: 16,
        marginBottom: 12
      }}
    >
      {text}
    </Text>
  );

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.screen }}>
      <StatusBar barStyle={isDark ? "light-content" : "dark-content"} />

      <View
        style={{
          paddingHorizontal: 16,
          paddingVertical: 18,
          backgroundColor: colors.card,
          shadowColor: "#000",
          shadowOffset: { width: 0, height: 3 },
          shadowOpacity: 0.05,
          shadowRadius: 6,
          elevation: 2
        }}
      >
        <View style={{ flexDirection: "row", alignItems: "center" }}>
          <View style={{ width: 4, height: 32, backgroundColor: colors.primary, borderRadius: 4, marginRight: 12 }} />
          <Text style={{ color: colors.text, fontSize: getFontSize("xl"), fontWeight: "700" }}>{t("settings")}</Text>
        </View>
      </View>

      <ScrollView 
        style={{ flex: 1 }}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingTop: 16, paddingBottom: 100 }}
      >
        <View style={{ marginBottom: 24 }}>
          {renderSectionLabel(t("account"))}
          <SettingItem
            icon="person-outline"
            title={t("accountSettings")}
            subtitle={t("accountSettingsSubtitle")}
            onPress={handleAccountPress}
          />
        </View>

        <View style={{ marginBottom: 24 }}>
          {renderSectionLabel(t("preferences"))}
          <SettingItem
            icon="notifications-outline"
            title={t("notifications")}
            subtitle={t("notificationsSubtitle")}
            onPress={handleNotificationsPress}
            rightComponent={
              <Switch
                value={notificationsEnabled}
                onValueChange={setNotificationsEnabled}
                trackColor={{ false: colors.border, true: colors.primary }}
                thumbColor={colors.card}
              />
            }
            showChevron={false}
          />
          
          <SettingItem
            icon="moon-outline"
            title={t("darkMode")}
            subtitle={t("darkModeSubtitle")}
            onPress={handleAppearancePress}
            rightComponent={
              <Switch
                value={theme === "dark"}
                onValueChange={(value) => changeTheme(value ? "dark" : "light")}
                trackColor={{ false: "#E5E7EB", true: "#DC2626" }}
                thumbColor="#FFFFFF"
              />
            }
            showChevron={false}
          />
          
          <SettingItem
            icon="play-circle-outline"
            title={t("autoPlayVideos")}
            subtitle={t("autoPlayVideosSubtitle")}
            rightComponent={
              <Switch
                value={autoPlayEnabled}
                onValueChange={setAutoPlayEnabled}
                trackColor={{ false: colors.border, true: colors.primary }}
                thumbColor={colors.card}
              />
            }
            showChevron={false}
          />
          
          <SettingItem
            icon="language-outline"
            title={t("language")}
            subtitle={t("language")}
            onPress={handleLanguagePress}
          />
        </View>

        <View style={{ marginBottom: 24 }}>
          {renderSectionLabel(t("dataStorage"))}
          <SettingItem
            icon="shield-checkmark-outline"
            title={t("privacySecurity")}
            subtitle={t("privacySecuritySubtitle")}
            onPress={handlePrivacyPress}
          />
          
          <SettingItem
            icon="server-outline"
            title={t("storage")}
            subtitle={t("storageSubtitle")}
            onPress={handleStoragePress}
          />
        </View>


        <View style={{ marginBottom: 24 }}>
          {renderSectionLabel(t("about"))}
          <SettingItem icon="information-circle-outline" title={t("aboutVOP")} subtitle={t("version")} onPress={handleAboutPress} />

          <SettingItem icon="document-text-outline" title={t("termsOfService")} onPress={handleTermsPress} />

          <SettingItem icon="lock-closed-outline" title={t("privacyPolicy")} onPress={handlePrivacyPolicyPress} />
        </View>

        <View style={{ marginBottom: 24, paddingHorizontal: 16 }}>
          <TouchableOpacity
            onPress={handleLogout}
            activeOpacity={0.7}
            style={{
              backgroundColor: colors.primary,
              borderRadius: 24,
              paddingVertical: 16,
              alignItems: "center",
              justifyContent: "center",
              shadowColor: colors.primary,
              shadowOpacity: 0.4,
              shadowRadius: 12,
              shadowOffset: { width: 0, height: 6 }
            }}
          >
            <View style={{ flexDirection: "row", alignItems: "center" }}>
              <Ionicons name="log-out-outline" size={24} color="#FFFFFF" />
              <Text style={{ color: "#FFFFFF", fontSize: getFontSize("md"), fontWeight: "600", marginLeft: 12, }}>{t("logOut")}</Text>
            </View>
          </TouchableOpacity>
        </View>

        <View style={{ alignItems: "center", paddingVertical: 32 }}>
          <View
            style={{
              width: 64,
              height: 64,
              borderRadius: 20,
              backgroundColor: "rgba(255, 102, 0, 0.15)",
              alignItems: "center",
              justifyContent: "center",
              marginBottom: 12
            }}
          >
            <Image source={brandLogo} style={{ width: 140, height: 40, resizeMode: "contain", marginBottom: 6 }} />
          </View>
          <Text style={{ color: colors.text, fontSize: getFontSize("lg"), fontWeight: "700" }}>VOP</Text>
          <Text style={{ color: colors.muted, fontSize: getFontSize("sm"), marginTop: 4 }}>{t("voiceOfPeople")}</Text>
          <Text style={{ color: colors.muted, fontSize: getFontSize("sm"), marginTop: 4 }}>{t("version")}</Text>
          <Text style={{ color: colors.muted, fontSize: getFontSize("xs"), marginTop: 8 }}>{t("allRightsReserved")}</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}