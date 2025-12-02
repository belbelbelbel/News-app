import AsyncStorage from "@react-native-async-storage/async-storage";
import { ReactNode, createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

type ThemeMode = "light" | "dark";
export type FontSizeOption = "small" | "medium" | "large";
export type FontLevel = "xs" | "sm" | "md" | "lg" | "xl";

interface ThemeContextValue {
  theme: ThemeMode;
  isDark: boolean;
  colors: {
    screen: string;
    card: string;
    text: string;
    muted: string;
    border: string;
    primary: string;
  };
  fontSize: FontSizeOption;
  changeTheme: (mode: ThemeMode) => Promise<void>;
  changeFontSize: (size: FontSizeOption) => Promise<void>;
  getFontSize: (level?: FontLevel) => number;
  isReady: boolean;
}

const THEME_KEY = "app_theme";
const FONT_SIZE_KEY = "app_font_size";

const fontSizeMap: Record<FontSizeOption, Record<FontLevel, number>> = {
  small: { xs: 10, sm: 12, md: 14, lg: 18, xl: 22 },
  medium: { xs: 12, sm: 14, md: 16, lg: 20, xl: 24 },
  large: { xs: 14, sm: 16, md: 18, lg: 22, xl: 26 },
};

const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<ThemeMode>("light");
  const [fontSize, setFontSize] = useState<FontSizeOption>("medium");
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const [storedTheme, storedFont] = await Promise.all([
          AsyncStorage.getItem(THEME_KEY),
          AsyncStorage.getItem(FONT_SIZE_KEY),
        ]);

        if (storedTheme === "light" || storedTheme === "dark") {
          setTheme(storedTheme);
        }

        if (storedFont === "small" || storedFont === "medium" || storedFont === "large") {
          setFontSize(storedFont);
        }
      } catch (error) {
        console.error("Error loading appearance preferences:", error);
      } finally {
        setIsReady(true);
      }
    })();
  }, []);

  const changeTheme = useCallback(async (mode: ThemeMode) => {
    setTheme(mode);
    try {
      await AsyncStorage.setItem(THEME_KEY, mode);
    } catch (error) {
      console.error("Failed to save theme preference:", error);
    }
  }, []);

  const changeFontSize = useCallback(async (size: FontSizeOption) => {
    setFontSize(size);
    try {
      await AsyncStorage.setItem(FONT_SIZE_KEY, size);
    } catch (error) {
      console.error("Failed to save font size preference:", error);
    }
  }, []);

  const getFontSize = useCallback(
    (level: FontLevel = "md") => fontSizeMap[fontSize][level],
    [fontSize]
  );

  const value = useMemo<ThemeContextValue>(
    () => ({
      theme,
      isDark: theme === "dark",
      colors: {
        screen: theme === "dark" ? "#080808" : "#FFFFFF",
        card: theme === "dark" ? "#141414" : "#FFFFFF",
        text: theme === "dark" ? "#FFFFFF" : "#080808",
        muted: theme === "dark" ? "#C5C5C5" : "#5C5C5C",
        border: theme === "dark" ? "#262626" : "#E6E6E6",
        primary: "#FF6600",
      },
      fontSize,
      changeTheme,
      changeFontSize,
      getFontSize,
      isReady,
    }),
    [theme, fontSize, changeTheme, changeFontSize, getFontSize, isReady]
  );

  if (!isReady) {
    return null;
  }

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error("useTheme must be used within a ThemeProvider");
  }
  return ctx;
}

