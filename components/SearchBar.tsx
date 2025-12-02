import { useTheme } from "@/contexts/ThemeContext";
import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import { TextInput, TouchableOpacity, View, ViewStyle } from "react-native";

interface SearchBarProps {
  value?: string;
  placeholder?: string;
  onChangeText?: (text: string) => void;
  onSubmit?: (text: string) => void;
  onPressSearch?: () => void;
  containerStyle?: ViewStyle;
  autoFocus?: boolean;
  editable?: boolean;
}

export default function SearchBar({
  value,
  placeholder = "Search",
  onChangeText,
  onSubmit,
  onPressSearch,
  containerStyle,
  autoFocus,
  editable = true
}: SearchBarProps) {
  const { colors, getFontSize } = useTheme();
  const [internalValue, setInternalValue] = useState("");

  const handleChange = (text: string) => {
    if (editable) {
      setInternalValue(text);
      onChangeText?.(text);
    } else {
      onPressSearch?.();
    }
  };

  const handleSubmit = () => {
    const finalValue = editable ? value ?? internalValue : "";
    onSubmit?.(finalValue?.trim() ?? "");
  };

  return (
    <View
      style={[
        {
          flexDirection: "row",
          alignItems: "center",
          backgroundColor: colors.card,
          borderColor: colors.border,
          borderWidth: 1,
          borderRadius: 16,
          paddingHorizontal: 16,
          paddingVertical: 12,
          shadowColor: "#000",
          shadowOpacity: 0.05,
          shadowRadius: 8,
          shadowOffset: { width: 0, height: 4 },
          elevation: 3
        },
        containerStyle
      ]}
    >
      <Ionicons name="search" size={20} color={colors.muted} />
      {editable ? (
        <TextInput
          style={{
            flex: 1,
            marginLeft: 12,
            color: colors.text,
            fontSize: getFontSize("md"),
            paddingVertical: 0
          }}
          placeholder={placeholder}
          placeholderTextColor={colors.muted}
          value={value ?? internalValue}
          onChangeText={handleChange}
          returnKeyType="search"
          onSubmitEditing={handleSubmit}
          autoFocus={autoFocus}
        />
      ) : (
        <TouchableOpacity
          style={{ flex: 1, marginLeft: 12 }}
          activeOpacity={0.8}
          onPress={onPressSearch}
        >
          <View pointerEvents="none">
            <TextInput
              style={{
                color: colors.muted,
                fontSize: getFontSize("md"),
                paddingVertical: 0
              }}
              editable={false}
              placeholder={placeholder}
              placeholderTextColor={colors.muted}
              value={value ?? internalValue}
            />
          </View>
        </TouchableOpacity>
      )}
      <TouchableOpacity onPress={handleSubmit} activeOpacity={0.8}>
        <Ionicons name="arrow-forward-circle" size={24} color={colors.primary} />
      </TouchableOpacity>
    </View>
  );
}

