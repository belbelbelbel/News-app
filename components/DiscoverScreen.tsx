import { Category, Country, countryList, newsCategoryList } from "@/constants/contents";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useState } from "react";
import {
  FlatList,
  ScrollView,
  StatusBar,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";



export default function DiscoverScreen() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategories, setSelectedCategories] = useState<string[]>(["All"]);
  const [selectedCountries, setSelectedCountries] = useState<string[]>(["All"]);
  const categories: Category[] = newsCategoryList;

  const countries: Country[] = countryList;

  const toggleCategory = (category: string) => {
    if (category === "All") {
      setSelectedCategories(["All"]);
      return;
    }

    let newSelection = [...selectedCategories];
    
    if (newSelection.includes("All")) {
      newSelection = newSelection.filter(c => c !== "All");
    }

    if (newSelection.includes(category)) {
      newSelection = newSelection.filter(c => c !== category);
    } else {
      newSelection.push(category);
    }

    if (newSelection.length === 0) {
      newSelection = ["All"];
    }

    setSelectedCategories(newSelection);
  };

  const toggleCountry = (country: string) => {
    if (country === "All") {
      setSelectedCountries(["All"]);
      return;
    }

    let newSelection = [...selectedCountries];

    if (newSelection.includes("All")) {
      newSelection = newSelection.filter(c => c !== "All");
    }

    if (newSelection.includes(country)) {
      newSelection = newSelection.filter(c => c !== country);
    } else {
      newSelection.push(country);
    }

    if (newSelection.length === 0) {
      newSelection = ["All"];
    }

    setSelectedCountries(newSelection);
  };

  const handleSearch = () => {
    const searchParams = {
      query: searchQuery.trim(),
      categories: selectedCategories.filter(c => c !== "All"),
      countries: selectedCountries.filter(c => c !== "All"),
    };

    console.log("Search params:", searchParams);
    
  
    router.push({
      pathname: "/results",
      params: {
        query: searchParams.query,
        categories: JSON.stringify(searchParams.categories),
        countries: JSON.stringify(searchParams.countries),
      }
    });
  };


  const renderCategoryChip = ({ item }: { item: Category }) => {
    const isSelected = selectedCategories.includes(item.title);
    
    return (
      <TouchableOpacity
        onPress={() => toggleCategory(item.title)}
        className={`px-4 py-2 rounded-full mr-3 mb-3 shadow-sm ${
          isSelected 
            ? 'bg-red-600 shadow-red-200' 
            : 'bg-white border border-gray-200 shadow-gray-100'
        }`}
        activeOpacity={0.7}
      >
        <Text className={`font-medium ${
          isSelected ? 'text-white' : 'text-gray-700'
        }`}>
          {item.title}
        </Text>
      </TouchableOpacity>
    );
  };

  const renderCountryChip = ({ item }: { item: Country }) => {
    const isSelected = selectedCountries.includes(item.title);
    
    return (
      <TouchableOpacity
        onPress={() => toggleCountry(item.title)}
        className={`px-4 py-2 rounded-full mr-3 mb-3 shadow-sm ${
          isSelected 
            ? 'bg-blue-600 shadow-blue-200' 
            : 'bg-white border border-gray-200 shadow-gray-100'
        }`}
        activeOpacity={0.7}
      >
        <Text className={`font-medium ${
          isSelected ? 'text-white' : 'text-gray-700'
        }`}>
          {item.title}
        </Text>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      <StatusBar barStyle="dark-content" />
      
      <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
        <View className="px-6 py-4 bg-white shadow-sm">
          <View className="flex-row items-center justify-between">
            <View className="flex-row items-center">
              <View className="w-1 h-8 bg-red-600 mr-3 rounded-full" />
              <Text className="text-2xl font-bold text-gray-900">Discover News</Text>
            </View>
            <TouchableOpacity className="p-2">
              <Ionicons name="notifications-outline" size={24} color="#333" />
            </TouchableOpacity>
          </View>
        </View>

 

        <View className="px-6 py-6 bg-white">
          <Text className="text-lg font-semibold text-gray-900 mb-4">
            Search for specific topics
          </Text>
          <View className="bg-gray-50 rounded-xl border border-gray-200 shadow-sm">
            <TextInput
              className="px-4 py-4 text-gray-900 text-base"
              placeholder="e.g., artificial intelligence, climate change..."
              placeholderTextColor="#9CA3AF"
              value={searchQuery}
              onChangeText={setSearchQuery}
              multiline={false}
            />
          </View>
        </View>

 
        <View className="px-6 py-4 bg-white border-t border-gray-100">
          <Text className="text-lg font-semibold text-gray-900 mb-4">
            Categories
          </Text>
          <Text className="text-sm text-gray-600 mb-4">
            Select one or more categories (tap to toggle)
          </Text>
          <FlatList
            data={categories}
            renderItem={renderCategoryChip}
            keyExtractor={(item) => item.id.toString()}
            numColumns={3}
            showsVerticalScrollIndicator={false}
            scrollEnabled={false}
          />
        </View>

 
        <View className="px-6 py-4 bg-white border-t border-gray-100">
          <Text className="text-lg font-semibold text-gray-900 mb-4">
            Countries
          </Text>
          <Text className="text-sm text-gray-600 mb-4">
            Select one or more countries (tap to toggle)
          </Text>
          <FlatList
            data={countries}
            renderItem={renderCountryChip}
            keyExtractor={(item) => item.id.toString()}
            numColumns={2}
            showsVerticalScrollIndicator={false}
            scrollEnabled={false}
          />
        </View>

 
        {(selectedCategories.length > 0 || selectedCountries.length > 0) && (
          <View className="px-6 py-4 bg-blue-50 border-t border-blue-100">
            <Text className="text-sm font-medium text-blue-900 mb-2">
              Current Selection:
            </Text>
            <Text className="text-sm text-blue-700">
              Categories: {selectedCategories.join(", ")}
            </Text>
            <Text className="text-sm text-blue-700 mt-1">
              Countries: {selectedCountries.join(", ")}
            </Text>
          </View>
        )}

 
        <View className="px-6 py-8 bg-white">
          <TouchableOpacity
            onPress={handleSearch}
            className="bg-red-600 rounded-xl py-4 px-6 shadow-lg shadow-red-200 active:bg-red-700"
            activeOpacity={0.9}
          >
            <View className="flex-row items-center justify-center">
              <Ionicons name="search" size={24} color="white" />
              <Text className="text-white text-lg font-bold ml-3">
                Search News
              </Text>
            </View>
          </TouchableOpacity>
        </View>

 
        <View className="h-20" />
      </ScrollView>
    </SafeAreaView>
  );
}