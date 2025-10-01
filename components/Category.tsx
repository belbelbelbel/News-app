import { newsCategoryList } from "@/constants/contents";
import axios from "axios";
import { useState } from "react";
import { FlatList, Text, TouchableOpacity, useWindowDimensions, View } from "react-native";
import CategoryData from "./CategoryContents";

export default function CategoryPage() {
    const {width} = useWindowDimensions()
    const [activetab,setActiveTab] = useState('All')
    const [categoyList,setCategoryList] = useState([])
 

    const getCategoryNews = async( ) => {
        try {
            const URL = await axios.get(`https://newsdata.io/api/1/latest?apikey=${process.EXPO_PUBLIC_API_KEY}&category=${activetab}`)
            setCategoryList(URL.data.results)
            console.log(URL.data.results)
            
        } catch (error) {
            console.log(error)
        }
    }

       const handleActiveBar = (active:string ) => {
        setActiveTab(active)
        getCategoryNews()
    }

    return (
        <View>
            <View className="flex flex-row items-center justify-between my-8 px-4">
                <Text className="text-xl font-bold text-textPrimary">Category News</Text>
                <TouchableOpacity>
                    <Text className="font-bold text-gray-500">See All</Text>
                </TouchableOpacity>

            </View>
            <View style={{
                width: width
            }}
            className="border-b-black border-b-[1px]"
            >
                <FlatList data={categoyList} renderItem={({ item, index }) => (
                    <CategoryData item={item} index={index} />
                )}
                    ListHeaderComponent={(
                        <View className=" mx-0">
                            <FlatList data={newsCategoryList} renderItem={({ item, index }) => (
                                <TouchableOpacity className="mx-3" onPress={() => handleActiveBar(item.title)}>
                                    <Text className={`${activetab === item.title ? 'text-red-800': "black"}`}>{item.title}</Text>
                                </TouchableOpacity>
                            )}
                                showsHorizontalScrollIndicator={false}
                                horizontal />
                        </View>
                    )}
                // horizontal
                />
            </View>

        </View>
    )
}