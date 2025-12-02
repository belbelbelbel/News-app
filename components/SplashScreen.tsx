import { MotiView } from "moti";
import { useEffect } from "react";
import { Image, StatusBar, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

interface SplashScreenProps {
  onFinish?: () => void;
  imageSource?: any;
}

export default function SplashScreen({ onFinish, imageSource }: SplashScreenProps) {
  useEffect(() => {
    // Simulate loading time
    const timer = setTimeout(() => {
      if (onFinish) {
        onFinish();
      }
    }, 3000); // 3 seconds

    return () => clearTimeout(timer);
  }, [onFinish]);

  return (
    <SafeAreaView className="flex-1 bg-white">
      <StatusBar barStyle="dark-content" />
      <View className="flex-1 items-center justify-center bg-white">
        <MotiView
          from={{
            scale: 0.8,
            opacity: 0.5,
          }}
          animate={{
            scale: [0.8, 1.2, 1.0],
            opacity: [0.5, 1, 0.8, 1],
          }}
          transition={{
            type: "timing",
            duration: 2000,
            loop: true,
            repeatReverse: true,
          }}
          className="w-48 h-48 items-center justify-center"
        >
          {imageSource ? (
            <Image
              source={imageSource}
              style={{ width: 200, height: 200 }}
              resizeMode="contain"
            />
          ) : (
            <Image
              source={require("../assets/images/vop.png")}
              style={{ width: 200, height: 200 }}
              resizeMode="contain"
            />
          )}
        </MotiView>
      </View>
    </SafeAreaView>
  );
}

