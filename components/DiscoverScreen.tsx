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

interface Category {
  id: number;
  title: string;
  slug: string;
}

interface Country {
  id: number;
  title: string;
  code: string;
}

export default function DiscoverScreen() {
  const router = useRouter();
  
  // State
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategories, setSelectedCategories] = useState<string[]>(["All"]);
  const [selectedCountries, setSelectedCountries] = useState<string[]>(["All"]);

  // Categories data
  const categories: Category[] = [
    { id: 1, title: "All", slug: "" },
    { id: 2, title: "Politics", slug: "politics" },
    { id: 3, title: "Science", slug: "science" },
    { id: 4, title: "Entertainment", slug: "entertainment" },
    { id: 5, title: "Sports", slug: "sports" },
    { id: 6, title: "Technology", slug: "technology" },
    { id: 7, title: "Business", slug: "business" },
    { id: 8, title: "Health", slug: "health" },
    { id: 9, title: "World", slug: "world" },
    { id: 10, title: "Environment", slug: "environment" },
    { id: 11, title: "Food", slug: "food" },
    { id: 12, title: "Tourism", slug: "tourism" },
  ];

  // Countries data
  const countries: Country[] = [
    { id: 1, title: "All", code: "" },
    { id: 2, title: "India", code: "in" },
    { id: 3, title: "Australia", code: "au" },
    { id: 4, title: "United States", code: "us" },
    { id: 5, title: "France", code: "fr" },
    { id: 6, title: "UK", code: "gb" },
    { id: 7, title: "Germany", code: "de" },
    { id: 8, title: "Japan", code: "jp" },
    { id: 9, title: "Israel", code: "il" },
    { id: 10, title: "Canada", code: "ca" },
    { id: 11, title: "South Africa", code: "za" },
    { id: 12, title: "Brazil", code: "br" },
  ];

  // Handle category selection
  const toggleCategory = (category: string) => {
    if (category === "All") {
      setSelectedCategories(["All"]);
      return;
    }

    let newSelection = [...selectedCategories];
    
    // Remove "All" if it's selected and we're selecting something specific
    if (newSelection.includes("All")) {
      newSelection = newSelection.filter(c => c !== "All");
    }

    if (newSelection.includes(category)) {
      newSelection = newSelection.filter(c => c !== category);
    } else {
      newSelection.push(category);
    }

    // If nothing is selected, default to "All"
    if (newSelection.length === 0) {
      newSelection = ["All"];
    }

    setSelectedCategories(newSelection);
  };

  // Handle country selection
  const toggleCountry = (country: string) => {
    if (country === "All") {
      setSelectedCountries(["All"]);
      return;
    }

    let newSelection = [...selectedCountries];
    
    // Remove "All" if it's selected and we're selecting something specific
    if (newSelection.includes("All")) {
      newSelection = newSelection.filter(c => c !== "All");
    }

    if (newSelection.includes(country)) {
      newSelection = newSelection.filter(c => c !== country);
    } else {
      newSelection.push(country);
    }

    // If nothing is selected, default to "All"
    if (newSelection.length === 0) {
      newSelection = ["All"];
    }

    setSelectedCountries(newSelection);
  };

  // Handle search
  const handleSearch = () => {
    // Prepare search parameters
    const searchParams = {
      query: searchQuery.trim(),
      categories: selectedCategories.filter(c => c !== "All"),
      countries: selectedCountries.filter(c => c !== "All"),
    };

    console.log("Search params:", searchParams);
    
    // Navigate to results page
    router.push({
      pathname: "/results",
      params: {
        query: searchParams.query,
        categories: JSON.stringify(searchParams.categories),
        countries: JSON.stringify(searchParams.countries),
      }
    });
  };

  // Render category chip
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

  // Render country chip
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
        {/* Header */}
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

        {/* Search Bar */}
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

        {/* Categories Section */}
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

        {/* Countries Section */}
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

        {/* Selected Filters Summary */}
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

        {/* Search Button */}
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

        {/* Bottom spacing for safe area */}
        <View className="h-20" />
      </ScrollView>
    </SafeAreaView>
  );
}