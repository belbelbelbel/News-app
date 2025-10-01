import NewsFeedScreen from "@/components/NewsFeedScreen";
import axios from 'axios';
import { useState } from "react";
import { useWindowDimensions, View } from "react-native";

export default function Homepage() {
    const { width } = useWindowDimensions()
    const [breakingNews,setBreakingNews] = useState([])
    const [isloading,setIsloading] = useState(true)


    const getNewData = async() => {
        try{
            const URL = `https://newsdata.io/api/1/latest?apikey=${process.env.EXPO_PUBLIC_API_KEY}&language=en&image=1&removeduplicate=1&size=5&country=ng`
            const res = await axios.get(URL)
            console.log(res.data.results)
         if(res.data.status === "success") {
               setBreakingNews(res.data.results)
               setIsloading(false)
         }
        }
        catch(error) {
            console.log(error)
            setIsloading(false)
        }
    }
    return (
        <View className="flex-1">
            <NewsFeedScreen />
        </View>
    )
}