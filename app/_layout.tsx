import { Stack } from "expo-router";
import './global.css';
export default function RootLayout() {
  return (
    <Stack>
      <Stack.Screen name="index" options={{headerShown: false}}></Stack.Screen>
      <Stack.Screen name="(tabs)" options={{headerShown: false}}></Stack.Screen>
      <Stack.Screen name="results" options={{headerShown: false}}></Stack.Screen>
      <Stack.Screen name="article" options={{headerShown: false}}></Stack.Screen>

    </Stack>
  );
}
