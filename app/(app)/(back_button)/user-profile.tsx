import { AuthButton } from "@/components/auth/AuthButton";
import { AuthInput } from "@/components/auth/AuthInput";
import { PageWrapper } from "@/components/ScrollablePageWrapper";
import { colors } from "@/constants/styles";
import { useUser } from "@/hooks/useUser";
import { auth, db } from "@/lib/firebase";
import { Ionicons } from "@expo/vector-icons";
import { Stack, useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { updateEmail, updatePassword } from "firebase/auth";
import { doc, updateDoc } from "firebase/firestore";
import React, { useEffect, useState } from "react";
import { Alert, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function UserProfilePage() {
  const router = useRouter();
  const { user, refreshUserData } = useUser();
  
  const [formData, setFormData] = useState({
    username: user?.username || '',
    email: user?.email || '',
    password: '',
    confirmPassword: '',
    phone: (user as any)?.phone || user?.phoneNumber || ''
  });
  const [loading, setLoading] = useState(false);

  // Update form data when user data changes
  useEffect(() => {
    if (user) {
      setFormData({
        username: user.username || '',
        email: user.email || '',
        password: '',
        confirmPassword: '',
        phone: (user as any).phone || user.phoneNumber || ''
      });
    }
  }, [user]);

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleUpdate = async () => {
    // Basic validation
    if (!formData.username.trim()) {
      Alert.alert("שגיאה", "אנא הכנס שם משתמש");
      return;
    }
    
    if (!formData.email.trim()) {
      Alert.alert("שגיאה", "אנא הכנס כתובת אימייל");
      return;
    }
    
    if (formData.password && formData.password !== formData.confirmPassword) {
      Alert.alert("שגיאה", "הסיסמאות אינן תואמות");
      return;
    }
    if (formData.password && formData.password.length < 6) {
      Alert.alert("שגיאה", "הסיסמא חייבת להכיל לפחות 6 תווים");
      return;
    }

    setLoading(true);
    
    try {
      const currentUser = auth.currentUser;
      if (!currentUser) {
        Alert.alert("שגיאה", "משתמש לא מחובר");
        return;
      }

      console.log('Updating user profile:', formData);
      
      // Update Firestore user document
      const userDocRef = doc(db, 'users', currentUser.uid);
      const updateData: any = {
        username: formData.username,
        phone: formData.phone
      };

      // Update email if changed
      if (formData.email !== user?.email) {
        try {
          await updateEmail(currentUser, formData.email);
        } catch (err: any) {
          console.error('Error updating email:', err);
          if (err?.code === 'auth/requires-recent-login') {
            Alert.alert("שגיאה", "נדרש להתחבר שוב כדי לעדכן אימייל");
            throw err;
          }
          throw err;
        }
        updateData.email = formData.email;
      }

      // Update password if provided
      if (formData.password) {
        try {
          await updatePassword(currentUser, formData.password);
        } catch (err: any) {
          console.error('Error updating password:', err);
          if (err?.code === 'auth/requires-recent-login') {
            Alert.alert("שגיאה", "נדרש להתחבר שוב כדי לעדכן סיסמא");
            throw err;
          }
          throw err;
        }
      }

      await updateDoc(userDocRef, updateData);
      
      // Show success message and refresh user data
      Alert.alert("הצלחה", "הפרופיל עודכן בהצלחה", [
        {
          text: "אישור",
          onPress: async () => {
            await refreshUserData();
            router.back();
          }
        }
      ]);
      
    } catch (error) {
      console.error('Error updating profile:', error);
      Alert.alert("שגיאה", "שגיאה בעדכון הפרופיל");
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-white" style={{ paddingBottom: 200 }}>
      <StatusBar style="dark" />
      <Stack.Screen options={{ headerShown: false }} />

      <PageWrapper className="px-6 pt-[20%]">
        {/* Back Button */}
        <TouchableOpacity 
          className="absolute top-4 left-6 z-10 w-10 h-10 rounded-lg items-center justify-center"
          style={{ backgroundColor: colors.primaryDarker }}
          onPress={() => router.back()}
        >
          <Ionicons name="arrow-back" size={20} color="white" />
        </TouchableOpacity>

        {/* Page Title */}
        <View className="items-center mb-8">
          <Text
            className="font-bold text-[28px] text-center underline"
            style={{ color: colors.primaryDarker }}
          >
            פרטי משתמש קיימים
          </Text>
        </View>

        {/* Form Fields */}
        <View className="w-full mb-6">
          <AuthInput
            placeholder="שם משתמש"
            value={formData.username}
            onChangeText={(value) => handleInputChange('username', value)}
          />

          <AuthInput
            placeholder="דוא״ל"
            value={formData.email}
            onChangeText={(value) => handleInputChange('email', value)}
            keyboardType="email-address"
            autoCapitalize="none"
          />

          <AuthInput
            placeholder="סיסמא"
            value={formData.password}
            onChangeText={(value) => handleInputChange('password', value)}
            isPassword={true}
          />

          <AuthInput
            placeholder="אישור סיסמא"
            value={formData.confirmPassword}
            onChangeText={(value) => handleInputChange('confirmPassword', value)}
            isPassword={true}
          />

          <AuthInput
            placeholder="מספר טלפון"
            value={formData.phone}
            onChangeText={(value) => handleInputChange('phone', value)}
            keyboardType="phone-pad"
          />

          <AuthButton
            title="עדכן"
            onPress={handleUpdate}
            isLoading={loading}
            variant="primary"
            className="mt-6"
          />
        </View>
      </PageWrapper>
    </SafeAreaView>
  );
}
