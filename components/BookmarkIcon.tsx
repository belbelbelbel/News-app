import { Ionicons } from "@expo/vector-icons";
import { useEffect, useState } from "react";
import { Alert, TouchableOpacity } from "react-native";
import { isArticleSaved, toggleArticleSave, SavedArticle } from "@/utils/storage";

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
  const [isSaved, setIsSaved] = useState(false);
  const [loading, setLoading] = useState(true);

  // Check if article is saved on mount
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
      const newSavedState = await toggleArticleSave(article);
      setIsSaved(newSavedState);
      
      // Show brief feedback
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
    <TouchableOpacity
      onPress={handleToggle}
      className="p-1"
      activeOpacity={0.7}
      disabled={loading}
    >
      <Ionicons
        name={isSaved ? 'bookmark' : 'bookmark-outline'}
        size={size}
        color={isSaved && color !== 'white' ? '#DC2626' : color}
      />
    </TouchableOpacity>
  );
}