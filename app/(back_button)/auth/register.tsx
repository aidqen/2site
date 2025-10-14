import { AuthButton } from "@/components/auth/AuthButton";
import { AuthFooter } from "@/components/auth/AuthFooter";
import { AuthInput } from "@/components/auth/AuthInput";
import { SocialLoginButtons } from "@/components/auth/SocialLoginButtons";
import { colors } from "@/constants/styles";
import { AuthService } from "@/services/auth.service";
import { Stack, useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React, { useState } from "react";
import { Alert, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function RegisterScreen() {
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();


  async function signUpWithEmail() {
    if (!username || !email || !password || !confirmPassword) {
      const missingFields = [];
      if (!username) missingFields.push("Username");
      if (!email) missingFields.push("Email");
      if (!password) missingFields.push("Password");
      if (!confirmPassword) missingFields.push("Confirm Password");
      Alert.alert(
        "Error",
        `Please fill in the following fields: ${missingFields.join(", ")}`
      );
      return;
    }

    if (password !== confirmPassword) {
      Alert.alert("Error", "Passwords do not match");
      return;
    }

    if (password.length < 6) {
      Alert.alert("Error", "Password must be at least 6 characters long");
      return;
    }

    setLoading(true);
    const result = await AuthService.signUpWithEmail(email, password, username);
    
    if (result.success) {
      console.log("User signed up successfully!");
      router.push({ pathname: "/auth/questionaire", params: { uid: result.user?.uid } });
    } else {
      Alert.alert("Sign Up Error", result.error || "Sign up failed");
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

      <View className="flex-1 px-6 pt-[125px]">
        <View className="items-end mb-8">
          <Text
            className="font-bold text-[32px]"
            style={{ color: colors.primaryDarker }}
          >
            שלום!
          </Text>
          <Text
            className="font-bold text-[32px] mb-2"
            style={{ color: colors.primaryDarker }}
          >
            הירשם כדי להתחיל
          </Text>
        </View>

        <View className="w-full mb-6">
          <AuthInput
            placeholder="שם משתמש"
            value={username}
            onChangeText={setUsername}
            autoCapitalize="none"
          />

          <AuthInput
            placeholder='דוא"ל'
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

          <AuthInput
            placeholder="אישור סיסמא"
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            isPassword={true}
          />

          <AuthButton
            title="הירשם"
            onPress={signUpWithEmail}
            isLoading={loading}
          />
        </View>

        <SocialLoginButtons 
          onGooglePress={handleGoogleLogin}
          onFacebookPress={handleFacebookLogin}
        />

        <AuthFooter type="register" />
      </View>
    </SafeAreaView>
  );
}
