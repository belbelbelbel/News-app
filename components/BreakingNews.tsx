"use client"

import { useRef } from "react"
import { Animated, Text, TouchableOpacity, View, useWindowDimensions } from "react-native"
import SliderComponent from "./Slider"


export default function BreakingNewsPage({ data }: any) {
  const { width } = useWindowDimensions()
  const scrollX = useRef(new Animated.Value(0)).current
  const flatListRef = useRef<any>(null)
  const cardWidth = width
  const currentIndex = useRef(0)

  // useEffect(() => {
  //   if (!data || data.length <= 1) return

  //   const interval = setInterval(() => {
  //     currentIndex.current = (currentIndex.current + 1) % data.length

  //     flatListRef.current?.scrollToOffset({
  //       offset: currentIndex.current * cardWidth,
  //       animated: true,
  //     })
  //   }, 3000)

  //   return () => clearInterval(interval)
  // }, [data, cardWidth])

  if (!data || data.length === 0) {
    return (
      <View className="py-10">
        <Text className="text-center text-gray-500">No news available</Text>
      </View>
    )
  }

  return (
    <View className="pt-6">
      {/* Header */}
      <View className="flex flex-row items-center justify-between mb-4 px-4">
        <Text className="text-xl font-bold text-textPrimary">Popular Now</Text>
        <TouchableOpacity>
          {/* <Text className="font-bold text-gray-500">See All</Text> */}
        </TouchableOpacity>
      </View>

      {/* Carousel */}
      <Animated.FlatList
        ref={flatListRef}
        data={data}
        keyExtractor={(_, index) => index.toString()}
        renderItem={({ item }) => <SliderComponent item={item} />}
        horizontal
        showsHorizontalScrollIndicator={false}
        snapToInterval={100}
        decelerationRate="fast"
        bounces={false}
        pagingEnabled
        contentContainerStyle={{
          paddingHorizontal: 0,
        }}
        onScroll={Animated.event([{ nativeEvent: { contentOffset: { x: scrollX } } }], { useNativeDriver: false })}
        scrollEventThrottle={16}
        // onMomentumScrollEnd={(event) => {
        //   const newIndex = Math.round(event.nativeEvent.contentOffset.x / cardWidth)
        //   currentIndex.current = newIndex
        // }}
      />

      {/* Pagination Dots */}
      <View className="flex flex-row justify-center mt-4">
        {data.map((_: any, i: number) => {
          const inputRange = [(i - 1) * cardWidth, i * cardWidth, (i + 1) * cardWidth]

          const dotWidth = scrollX.interpolate({
            inputRange,
            outputRange: [8, 20, 8],
            extrapolate: "clamp",
          })

          const opacity = scrollX.interpolate({
            inputRange,
            outputRange: [0.3, 1, 0.3],
            extrapolate: "clamp",
          })

          return (
            <Animated.View
              key={i}
              style={{
                width: dotWidth,
                height: 8,
                borderRadius: 4,
                backgroundColor: "#333",
                marginHorizontal: 3,
                opacity,
              }}
            />
          )
        })}
      </View>
    </View>
  )
}
