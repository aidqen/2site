import { AuthButton } from "@/components/auth/AuthButton";
import { AuthFooter } from "@/components/auth/AuthFooter";
import { AuthInput } from "@/components/auth/AuthInput";
import { SocialLoginButtons } from "@/components/auth/SocialLoginButtons";
import { colors } from "@/constants/styles";
import { AuthService } from "@/services/auth.service";
import { Stack, useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React, { useState } from "react";
import { Alert, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function LoginScreen() {
  const router = useRouter();
  const [email, setEmail] = useState(__DEV__? "test112233@gmail.com": "");
  const [password, setPassword] = useState(__DEV__? "Test@112233" : "");
  const [loading, setLoading] = useState(false);
  // const auth =






  async function signInWithEmail() {
    if (!email || !password) {
      Alert.alert("Error", "Please fill in all fields");
      return;
    }

    setLoading(true);
    const result = await AuthService.signInWithEmail(email, password);
    
    if (result.success) {
      console.log("User signed in successfully:", result.user?.uid);
      router.replace("/home");
    } else {
      Alert.alert("Login Error", result.error || "Login failed");
    }
    
    setLoading(false);
  }

  async function handleFacebookLogin() {
    setLoading(true);
    const result = await AuthService.signInWithFacebook();
    
    if (result.success) {
      console.log("User signed in with Facebook!");
      router.replace("/home");
    } else {
      Alert.alert("Error", result.error || "Facebook login failed");
    }
    
    setLoading(false);
  }

  const handleGoogleLogin = async () => {
    setLoading(true);
    const result = await AuthService.signInWithGoogle();
    
    if (result.success) {
      console.log("User signed in with Google!");
      router.replace("/home");
    } else {
      Alert.alert("Error", result.error || "Google sign in failed");
    }
    
    setLoading(false);
  };

  return (
    <SafeAreaView className="flex-1 bg-white">
      <StatusBar style="dark" />
      <Stack.Screen options={{ headerShown: false }} />

      <View className="flex-1 px-6 pt-[20%]">
        <View className="items-end mb-8">
          <Text
            className="font-bold text-[32px]"
            style={{ color: colors.primaryDarker }}
          >
            ברוכים השבים!
          </Text>
          <Text
            className="font-bold text-[32px] mb-2"
            style={{ color: colors.primaryDarker }}
          >
            טוב לראות אותך שוב
          </Text>
        </View>

        <View className="w-full mb-6">
          <AuthInput
            placeholder="אימייל"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
          />

          <AuthInput
            placeholder="סיסמא"
            value={password}
            onChangeText={setPassword}
            isPassword={true}
          />

          <TouchableOpacity className="self-end mb-4" onPress={() => router.push('/auth/forgot-password')}>
            <Text
              className="font-semibold text-sm text-right"
              style={{ color: colors.primaryDarker }}
            >
              שכחת סיסמא?
            </Text>
          </TouchableOpacity>

          <AuthButton
            title="התחבר"
            onPress={signInWithEmail}
            isLoading={loading}
          />
        </View>

        <SocialLoginButtons
          onGooglePress={handleGoogleLogin}
          onFacebookPress={handleFacebookLogin}
        />

        <AuthFooter type="login" />
      </View>
    </SafeAreaView>
  );
}
