import FloatingLivePlayer from "@/components/FloatingLivePlayer";
import { LanguageProvider } from "@/contexts/LanguageContext";
import { LiveProvider } from "@/contexts/LiveContext";
import { ThemeProvider, useTheme } from "@/contexts/ThemeContext";
import { Stack } from "expo-router";
import { View } from "react-native";
import "./global.css";
function RootStack() {
  const { colors } = useTheme();
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: colors.screen }
      }}
    >
      <Stack.Screen name="index"></Stack.Screen>
      <Stack.Screen name="(tabs)"></Stack.Screen>
      <Stack.Screen name="results"></Stack.Screen>
      <Stack.Screen name="article"></Stack.Screen>
      <Stack.Screen name="notifications-center"></Stack.Screen>
      <Stack.Screen name="notifications"></Stack.Screen>
      <Stack.Screen name="settings"></Stack.Screen>
    </Stack>
  );
}

export default function RootLayout() {
  return (
    <ThemeProvider>
      <LanguageProvider>
        <LiveProvider>
          <View style={{ flex: 1 }}>
            <RootStack />
            <FloatingLivePlayer />
          </View>
        </LiveProvider>
      </LanguageProvider>
    </ThemeProvider>
  );
}
