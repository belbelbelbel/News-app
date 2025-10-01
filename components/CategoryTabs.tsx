import { FlatList, Text, TouchableOpacity, View } from "react-native";

interface Category {
  id: number;
  title: string;
  slug: string;
  selected: boolean;
}

interface CategoryTabsProps {
  categories: Category[];
  activeCategory: string;
  onCategoryPress: (category: string) => void;
}

export default function CategoryTabs({ categories, activeCategory, onCategoryPress }: CategoryTabsProps) {
  const renderTab = ({ item }: { item: Category }) => {
    const isActive = activeCategory === item.title;
    
    return (
      <TouchableOpacity
        onPress={() => onCategoryPress(item.title)}
        className={`mx-3 py-3 border-b-2 ${isActive ? 'border-red-600' : 'border-transparent'}`}
        activeOpacity={0.7}
      >
        <Text 
          className={`text-sm font-medium ${isActive ? 'text-red-600' : 'text-gray-600'}`}
        >
          {item.title}
        </Text>
      </TouchableOpacity>
    );
  };

  return (
    <View className="bg-white border-b border-gray-100">
      <FlatList
        data={categories}
        renderItem={renderTab}
        keyExtractor={(item) => item.id.toString()}
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{
          paddingHorizontal: 12,
        }}
        bounces={false}
      />
    </View>
  );
}