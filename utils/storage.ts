import AsyncStorage from '@react-native-async-storage/async-storage';

export interface SavedArticle {
  article_id: string;
  title: string;
  image_url: string;
  publishedAt: string;
  category: string[];
  country: string[];
  description?: string;
  source_name?: string;
  link?: string;
}

const SAVED_ARTICLES_KEY = 'saved_articles';

export const saveArticle = async (article: SavedArticle): Promise<boolean> => {
  try {
    const existingSaved = await getSavedArticles();
    const isAlreadySaved = existingSaved.some(saved => saved.article_id === article.article_id);
    
    if (isAlreadySaved) {
      return false; // Already saved
    }
    
    const updatedSaved = [...existingSaved, article];
    await AsyncStorage.setItem(SAVED_ARTICLES_KEY, JSON.stringify(updatedSaved));
    return true;
  } catch (error) {
    console.error('Error saving article:', error);
    return false;
  }
};

export const removeArticle = async (articleId: string): Promise<boolean> => {
  try {
    const existingSaved = await getSavedArticles();
    const updatedSaved = existingSaved.filter(article => article.article_id !== articleId);
    await AsyncStorage.setItem(SAVED_ARTICLES_KEY, JSON.stringify(updatedSaved));
    return true;
  } catch (error) {
    console.error('Error removing article:', error);
    return false;
  }
};

export const getSavedArticles = async (): Promise<SavedArticle[]> => {
  try {
    const saved = await AsyncStorage.getItem(SAVED_ARTICLES_KEY);
    return saved ? JSON.parse(saved) : [];
  } catch (error) {
    console.error('Error getting saved articles:', error);
    return [];
  }
};

export const isArticleSaved = async (articleId: string): Promise<boolean> => {
  try {
    const savedArticles = await getSavedArticles();
    return savedArticles.some(article => article.article_id === articleId);
  } catch (error) {
    console.error('Error checking if article is saved:', error);
    return false;
  }
};

export const toggleArticleSave = async (article: SavedArticle): Promise<boolean> => {
  try {
    const isSaved = await isArticleSaved(article.article_id);
    
    if (isSaved) {
      await removeArticle(article.article_id);
      return false; // Now not saved
    } else {
      await saveArticle(article);
      return true; // Now saved
    }
  } catch (error) {
    console.error('Error toggling article save:', error);
    return false;
  }
};