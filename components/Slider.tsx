import { Ionicons } from "@expo/vector-icons"
import moment from "moment"
import { Image, Text, useWindowDimensions, View } from "react-native"

export default function SliderComponent({ item }: any) {
  const { width } = useWindowDimensions()

  const getTimeAgo = (dateString: string) => {
    if (!dateString) return "Just now"
    const parsedDate = moment(new Date(dateString))
    return parsedDate.isValid() ? parsedDate.fromNow() : "Just now"
  }

  return (
    <View
      style={{ width: width * 0.5, marginHorizontal: 10, height: 250 }}
      className="rounded-2xl overflow-hidden relative bg-white"
    >
      {/* News Image */}
      <Image
        source={{ uri: item.image_url }}
        style={{ width: "100%", height: 120 }}
        resizeMode="cover"
      />


      <View className="absolute bottom-0 rounded-t-xl w-full shadow justify-center  flex  bg-black/80 h-40 backdrop-blur-md px-4 py-3">
        <View className="flex-row justify-between items-center mb-2">
          <View className="flex-row  items-center ">
            <View className="w-2 h-2 bg-gray-400 rounded-full mr-2" />
            <Text className="text-xs text-white mr-3">
              {getTimeAgo(item.publishedAt)}
            </Text>
            {item.category && (
              <Text className="text-xs text-white capitalize">{item.category}</Text>
            )}
          </View>
          <Text>
            <Ionicons name="people" size={20} color={'white'}/>
          </Text>
        </View>

        {/* Title */}
        <Text
          className="text-lg font-bold text-white leading-tight"
          numberOfLines={3}
        >
          {item.title}
        </Text>
      </View>
    </View>
  )
}
