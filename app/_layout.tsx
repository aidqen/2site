import { AuthProvider } from "@/context/AuthContext";
import store from "@/store/reducer";
import "@react-native-firebase/app";
import { Stack } from "expo-router";
import { reloadAsync } from "expo-updates";
import React from "react";
import { I18nManager } from "react-native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import { Provider } from "react-redux";
import "./globals.css";

export default function RootLayout() {
  if (I18nManager.isRTL) {
    I18nManager.allowRTL(false);
    I18nManager.forceRTL(false);
    reloadAsync();
  }
  return (
    <SafeAreaProvider>
      <AuthProvider>
        <Provider store={store}>
          <SafeAreaView style={{ flex: 1, backgroundColor: "white" }} edges={["top"]}>
            <Stack
              screenOptions={{
                headerShown: false,
                contentStyle: { backgroundColor: "white" },
                animation: "slide_from_right",
                presentation: "card",
                animationDuration: 200,
                gestureEnabled: true,
                gestureDirection: "horizontal",
              }}
            />
          </SafeAreaView>
        </Provider>
      </AuthProvider>
    </SafeAreaProvider>
  );
}
