import { LanguageCode, TranslationKey, translations } from "@/constants/translations";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { ReactNode, createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

const STORAGE_KEY = "app_language";

type TranslationParams = Record<string, string | number>;

interface LanguageContextValue {
  language: LanguageCode;
  changeLanguage: (code: LanguageCode) => Promise<void>;
  t: (key: TranslationKey, params?: TranslationParams) => string;
  isLoading: boolean;
}

const LanguageContext = createContext<LanguageContextValue | undefined>(undefined);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguage] = useState<LanguageCode>("en");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const savedLanguage = await AsyncStorage.getItem(STORAGE_KEY);
        if (savedLanguage && savedLanguage in translations) {
          setLanguage(savedLanguage as LanguageCode);
        }
      } catch (error) {
        console.error("Error loading saved language:", error);
      } finally {
        setIsLoading(false);
      }
    })();
  }, []);

  const changeLanguage = useCallback(async (code: LanguageCode) => {
    setLanguage(code);
    try {
      await AsyncStorage.setItem(STORAGE_KEY, code);
    } catch (error) {
      console.error("Error saving language preference:", error);
    }
  }, []);

  const translate = useCallback(
    (key: TranslationKey, params?: TranslationParams) => {
      const template = translations[language]?.[key] ?? translations.en[key] ?? key;

      if (!params) {
        return template;
      }

      return Object.keys(params).reduce((acc, paramKey) => {
        const matcher = new RegExp(`{{\\s*${paramKey}\\s*}}`, "g");
        return acc.replace(matcher, String(params[paramKey]));
      }, template);
    },
    [language]
  );

  const value = useMemo(
    () => ({
      language,
      changeLanguage,
      t: translate,
      isLoading,
    }),
    [language, changeLanguage, translate, isLoading]
  );

  if (isLoading) {
    return null;
  }

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error("useLanguage must be used within a LanguageProvider");
  }
  return context;
}

