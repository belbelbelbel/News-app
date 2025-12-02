import { FontLevel, useTheme } from "@/contexts/ThemeContext";
import { ForwardedRef, forwardRef, PropsWithChildren } from "react";
import {
    ScrollView,
    ScrollViewProps,
    Text,
    TextProps,
    View,
    ViewProps
} from "react-native";
import { SafeAreaView, SafeAreaViewProps } from "react-native-safe-area-context";

interface ThemedTextProps extends TextProps {
  level?: FontLevel;
  muted?: boolean;
}

function ThemedSafeAreaViewBase(props: SafeAreaViewProps, ref: ForwardedRef<SafeAreaView>) {
  const { colors } = useTheme();
  return (
    <SafeAreaView
      ref={ref}
      {...props}
      style={[{ flex: 1, backgroundColor: colors.screen }, props.style]}
    />
  );
}

function ThemedViewBase(props: ViewProps, ref: ForwardedRef<View>) {
  const { colors } = useTheme();
  return (
    <View
      ref={ref}
      {...props}
      style={[{ backgroundColor: colors.card }, props.style]}
    />
  );
}

function ThemedScrollViewBase(props: ScrollViewProps, ref: ForwardedRef<ScrollView>) {
  const { colors } = useTheme();
  return (
    <ScrollView
      ref={ref}
      {...props}
      style={[{ backgroundColor: colors.screen }, props.style]}
    />
  );
}

function ThemedTextBase(
  { level = "md", muted = false, style, children, ...rest }: PropsWithChildren<ThemedTextProps>,
  ref: ForwardedRef<Text>
) {
  const { colors, getFontSize } = useTheme();
  return (
    <Text
      ref={ref}
      {...rest}
      style={[
        { color: muted ? colors.muted : colors.text, fontSize: getFontSize(level) },
        style
      ]}
    >
      {children}
    </Text>
  );
}

export const ThemedSafeAreaView = forwardRef(ThemedSafeAreaViewBase);
export const ThemedView = forwardRef(ThemedViewBase);
export const ThemedScrollView = forwardRef(ThemedScrollViewBase);
export const ThemedText = forwardRef(ThemedTextBase);

