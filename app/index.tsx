import { useRouter } from "expo-router";
import { MotiText, MotiView } from "moti";
import {
  ImageBackground,
  StatusBar,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

export default function Index() {
  const router = useRouter();

  return (
    <View className="flex-1">
      <ImageBackground
        source={require("../assets/images/introimg.jpg")}
        resizeMode="cover"
        className="flex-1 justify-end items-center px-6 pb-28"
      >
        {/* Dark overlay */}
        <View className="absolute inset-0 bg-[rgba(0,0,0,0.6)]"/>

        <MotiText
          from={{ opacity: 0, translateY: 40 }}
          animate={{ opacity: 1, translateY: 0 }}
          transition={{ type: "timing", duration: 800 }}
          className="text-white text-3xl font-extrabold text-center mb-3"
        >
          Stay Informed, Stay Ahead
        </MotiText>
        <MotiText className="text-white font-semibold text-md text-center mb-6"
        from={{opacity: 0, translateY: 50}}
        animate={{opacity: 1, translateY: 0}}
        transition={{type: 'timing',duration: 800}}
        >
          Stay updated with our generous news app, remember to subscribe for unlimited information  
        </MotiText>

        <MotiView
          from={{ opacity: 0, translateY: 60 }}
          animate={{ opacity: 1, translateY: 0 }}
          transition={{ type: "timing", duration: 900, delay: 300 }}
          className="w-full"
        >
          <TouchableOpacity
            className="rounded-lg flex justify-center items-center bg-[#E63946] py-4 shadow-lg shadow-black/40"
            activeOpacity={0.8}
            onPress={() => router.replace('/(tabs)')}
          >
            <Text className="text-white font-bold text-lg uppercase tracking-wide">
              Get Started
            </Text>
          </TouchableOpacity>
        </MotiView>

        <StatusBar barStyle="light-content" />
      </ImageBackground>
    </View>
  );
}
