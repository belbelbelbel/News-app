import { useTheme } from "@/contexts/ThemeContext";
import { isArticleSaved, SavedArticle, toggleArticleSave } from "@/utils/storage";
import { hasAccount } from "@/utils/userStorage";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { Alert, TouchableOpacity } from "react-native";

interface BookmarkIconProps {
  article: SavedArticle;
  size?: number;
  color?: string;
  onToggle?: (articleId: string, saved: boolean) => void;
}

export default function BookmarkIcon({
  article,
  size = 20,
  color = 'white',
  onToggle
}: BookmarkIconProps) {
  const { colors } = useTheme();
  const router = useRouter();
  const [isSaved, setIsSaved] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkSavedStatus = async () => {
      try {
        const saved = await isArticleSaved(article.article_id);
        setIsSaved(saved);
      } catch (error) {
        console.error("Error checking saved status:", error);
      } finally {
        setLoading(false);
      }
    };
    
    if (article.article_id) {
      checkSavedStatus();
    }
  }, [article.article_id]);

  const handleToggle = async () => {
    if (loading) return;
    
    try {
      const loggedIn = await hasAccount();
      if (!loggedIn) {
        Alert.alert(
          "Sign in required",
          "You need an account to save articles.",
          [
            { text: "Not now", style: "cancel" },
            {
              text: "Create account",
              onPress: () => {
                try {
                  router.push("/settings/create-account" as any);
                } catch {
                  router.push("/settings/account" as any);
                }
              }
            }
          ]
        );
        return;
      }

      const newSavedState = await toggleArticleSave(article);
      setIsSaved(newSavedState);
      
      if (newSavedState) {
        console.log("Article saved successfully");
      } else {
        console.log("Article removed from saved");
      }
      
      if (onToggle) {
        onToggle(article.article_id, newSavedState);
      }
    } catch (error) {
      console.error("Error toggling bookmark:", error);
      Alert.alert("Error", "Failed to save article. Please try again.");
    }
  };

  return (
    <TouchableOpacity onPress={handleToggle} style={{ padding: 4 }} activeOpacity={0.7} disabled={loading}>
      <Ionicons
        name={isSaved ? 'bookmark' : 'bookmark-outline'}
        size={size}
        color={isSaved && color !== 'white' ? colors.primary : color}
      />
    </TouchableOpacity>
  );
}