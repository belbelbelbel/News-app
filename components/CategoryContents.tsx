import { Image, View } from "react-native";

export default function CategoryData({ item }: any) {
    return (
        <View className="w-full">
            <View>
                <Image
                    source={{ uri: item.image_url }}
                    style={{ width: "100%", height: 120 }}
                    resizeMode="cover"
                />
            </View>
        </View>
    )
}