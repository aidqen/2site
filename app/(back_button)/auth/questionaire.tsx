import { AuthButton } from "@/components/auth/AuthButton";
import { AuthInput } from "@/components/auth/AuthInput";
import { colors } from "@/constants/styles";
import { Foundation, Ionicons } from "@expo/vector-icons";
import firestore from "@react-native-firebase/firestore";
import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import React, { useState } from "react";
import { useSafeAreaInsets } from "react-native-safe-area-context";


import {
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
export default function WelcomeScreen() {
  const router = useRouter();
    const insets = useSafeAreaInsets();
  const { uid } = useLocalSearchParams();
  console.log("i am on question ", uid);
  const [selected, setSelected] = useState({
    gender: "male",
    over65: "no",
    physcalActivity: "doing",
    jointPain: "nothing",
    chronicDisease: "nothing",
  });
  const [phone, setPhone] = useState("");
  const updateUser = async () => {
    await firestore().collection("users").doc(uid).set(
      {
        gender: selected.gender,
        over65: selected.over65,
        physcalActivity: selected.physcalActivity,
        jointPain: selected.jointPain,
        chronicDisease: selected.chronicDisease,
        phone: phone,
      },
      { merge: true }
    );
  };
  return (
    <SafeAreaView className="flex-1">
      <KeyboardAvoidingView
        style={{ flex: 1, backgroundColor: "white" }}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        <Stack.Screen options={{ headerShown: false }} />
        <ScrollView
            contentContainerStyle={{ flexGrow: 1, paddingTop: insets.top + 20 }}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <View className="flex-1 ">
            {/* Header */}
            <View className="items-center my-10">
              <Text
                className="font-bold text-[32px]"
                style={{ color: colors.primaryDarker }}
              >
                שאלון קצר לפני
              </Text>
              <Text
                className="font-bold text-[32px] mb-2"
                style={{ color: colors.primaryDarker }}
              >
                שממשיכים
              </Text>
            </View>

            <View style={styles.infoContainer}>
              <View style={styles.innerInfoContainer}>
                {/*Gender/sex  */}
                <View>
                  <View
                    className="flex-row-reverse items-center"
                    style={styles.innerContainer}
                  >
                    <Text
                      className="text-[20px] font-normal"
                      style={{ color: colors.primaryDarker }}
                    >
                      מין:
                    </Text>
                    <View
                      className="flex-row"
                      style={styles.maleFemaleContainer}
                    >
                      <View
                        className="flex-row items-center"
                        style={styles.maleContainer}
                      >
                        <Foundation
                          name="female-symbol"
                          size={37}
                          color="red"
                        />
                        <TouchableOpacity
                          onPress={() =>
                            setSelected((pre) => ({ ...pre, gender: "female" }))
                          }
                        >
                          <Ionicons
                            name={
                              selected.gender === "female"
                                ? "radio-button-on"
                                : "radio-button-off"
                            }
                            size={15}
                            color={"#50C8EF"}
                          />
                        </TouchableOpacity>
                      </View>
                      <View
                        className="flex-row items-center"
                        style={styles.maleContainer}
                      >
                        <Foundation
                          name="male-symbol"
                          size={37}
                          color="#50C8EF"
                        />
                        <TouchableOpacity
                          onPress={() =>
                            setSelected((pre) => ({ ...pre, gender: "male" }))
                          }
                        >
                          <Ionicons
                            name={
                              selected.gender === "male"
                                ? "radio-button-on"
                                : "radio-button-off"
                            }
                            size={15}
                            color={"#50C8EF"}
                          />
                        </TouchableOpacity>
                      </View>
                    </View>
                  </View>
                </View>

                {/* Age */}
                <View>
                  <View
                    className="flex-row-reverse items-center"
                    style={styles.innerContainer}
                  >
                    <Text
                      className="text-[20px] font-normal"
                      style={{ color: colors.primaryDarker }}
                    >
                      גיל:
                    </Text>
                    <View
                      className="flex-row"
                      style={styles.maleFemaleContainer}
                    >
                      <View
                        className="flex-row items-center"
                        style={styles.maleContainer}
                      >
                        <Text
                          className="text-[20px] font-normal"
                          style={{ color: colors.primaryDarker }}
                        >
                          {/* מתחת 65 */}Below65
                        </Text>
                        <TouchableOpacity
                          onPress={() =>
                            setSelected((pre) => ({ ...pre, over65: "no" }))
                          }
                        >
                          <Ionicons
                            name={
                              selected.over65 === "no"
                                ? "radio-button-on"
                                : "radio-button-off"
                            }
                            size={15}
                            color={"#50C8EF"}
                          />
                        </TouchableOpacity>
                      </View>
                      <View
                        className="flex-row items-center"
                        style={styles.maleContainer}
                      >
                        <Text
                          className="text-[20px] font-normal"
                          style={{ color: colors.primaryDarker }}
                        >
                          {/* מעל 65 */}over65
                        </Text>
                        <TouchableOpacity
                          onPress={() =>
                            setSelected((pre) => ({ ...pre, over65: "yes" }))
                          }
                        >
                          <Ionicons
                            name={
                              selected.over65 === "yes"
                                ? "radio-button-on"
                                : "radio-button-off"
                            }
                            size={15}
                            color={"#50C8EF"}
                          />
                        </TouchableOpacity>
                      </View>
                    </View>
                  </View>
                </View>

                {/*Physical Aactivity  */}
                <View>
                  <View
                    className="flex-row-reverse items-center"
                    style={styles.innerContainer}
                  >
                    <Text
                      className="text-[20px] font-normal"
                      style={{ color: colors.primaryDarker }}
                    >
                      פעילות גופנית:
                    </Text>
                    <View className="flex-row" style={styles.physicalContianer}>
                      <View
                        className="flex-row items-center"
                        style={styles.maleContainer}
                      >
                        <Text
                          className="text-[20px] font-normal"
                          style={{ color: colors.primaryDarker }}
                        >
                          לא עושה
                        </Text>
                        <TouchableOpacity
                          onPress={() =>
                            setSelected((pre) => ({
                              ...pre,
                              physcalActivity: "notDoing",
                            }))
                          }
                        >
                          <Ionicons
                            name={
                              selected.physcalActivity === "notDoing"
                                ? "radio-button-on"
                                : "radio-button-off"
                            }
                            size={15}
                            color={"#50C8EF"}
                          />
                        </TouchableOpacity>
                      </View>
                      <View
                        className="flex-row items-center"
                        style={styles.maleContainer}
                      >
                        <Text
                          className="text-[20px] font-normal"
                          style={{ color: colors.primaryDarker }}
                        >
                          עושה
                        </Text>
                        <TouchableOpacity
                          onPress={() =>
                            setSelected((pre) => ({
                              ...pre,
                              physcalActivity: "doing",
                            }))
                          }
                        >
                          <Ionicons
                            name={
                              selected.physcalActivity === "doing"
                                ? "radio-button-on"
                                : "radio-button-off"
                            }
                            size={15}
                            color={"#50C8EF"}
                          />
                        </TouchableOpacity>
                      </View>
                    </View>
                  </View>
                </View>

                {/* Joint Pain */}
                <View>
                  <View
                    className="flex-row-reverse items-center"
                    style={styles.jointInnerContainer}
                  >
                    <Text
                      className="text-[20px] font-normal"
                      style={{ color: colors.primaryDarker }}
                    >
                      כאבים במפרקים:
                    </Text>
                    <View className="flex-row" style={styles.jointContianer}>
                      <View
                        className="flex-row items-center"
                        style={styles.maleContainer}
                      >
                        <Text
                          className="text-[20px] font-normal"
                          style={{ color: colors.primaryDarker }}
                        >
                          {/* אין */}nothing
                        </Text>
                        <TouchableOpacity
                          onPress={() =>
                            setSelected((pre) => ({
                              ...pre,
                              jointPain: "nothing",
                            }))
                          }
                        >
                          <Ionicons
                            name={
                              selected.jointPain === "nothing"
                                ? "radio-button-on"
                                : "radio-button-off"
                            }
                            size={15}
                            color={"#50C8EF"}
                          />
                        </TouchableOpacity>
                      </View>
                      <View
                        className="flex-row items-center"
                        style={styles.maleContainer}
                      >
                        <Text
                          className="text-[20px] font-normal"
                          style={{ color: colors.primaryDarker }}
                        >
                          יש
                        </Text>
                        <TouchableOpacity
                          onPress={() =>
                            setSelected((pre) => ({
                              ...pre,
                              jointPain: "thereIs",
                            }))
                          }
                        >
                          <Ionicons
                            name={
                              selected.jointPain === "thereIs"
                                ? "radio-button-on"
                                : "radio-button-off"
                            }
                            size={15}
                            color={"#50C8EF"}
                          />
                        </TouchableOpacity>
                      </View>
                    </View>
                  </View>
                </View>
                {/* Chronic Disease */}
                <View>
                  <View
                    className="flex-row-reverse items-center"
                    style={styles.chronicInnerContainer}
                  >
                    <Text
                      className="text-[20px] font-normal"
                      style={{ color: colors.primaryDarker }}
                    >
                      מחלות כרוניות:
                    </Text>
                    <View className="flex-row" style={styles.jointContianer}>
                      <View
                        className="flex-row items-center"
                        style={styles.maleContainer}
                      >
                        <Text
                          className="text-[20px] font-normal"
                          style={{ color: colors.primaryDarker }}
                        >
                          אין
                        </Text>
                        <TouchableOpacity
                          onPress={() =>
                            setSelected((pre) => ({
                              ...pre,
                              chronicDisease: "nothing",
                            }))
                          }
                        >
                          <Ionicons
                            name={
                              selected.chronicDisease === "nothing"
                                ? "radio-button-on"
                                : "radio-button-off"
                            }
                            size={15}
                            color={"#50C8EF"}
                          />
                        </TouchableOpacity>
                      </View>
                      <View
                        className="flex-row items-center"
                        style={styles.maleContainer}
                      >
                        <Text
                          className="text-[20px] font-normal"
                          style={{ color: colors.primaryDarker }}
                        >
                          יש
                        </Text>
                        <TouchableOpacity
                          onPress={() =>
                            setSelected((pre) => ({
                              ...pre,
                              chronicDisease: "thereIs",
                            }))
                          }
                        >
                          <Ionicons
                            name={
                              selected.chronicDisease === "thereIs"
                                ? "radio-button-on"
                                : "radio-button-off"
                            }
                            size={15}
                            color={"#50C8EF"}
                          />
                        </TouchableOpacity>
                      </View>
                    </View>
                  </View>
                </View>
              </View>
              {/* Input && Button */}
              <View className="items-center" style={styles.inputButonContainer}>
                <View style={styles.phoneInput}>
                  <AuthInput
                    placeholder="מספר טלפון"
                    value={phone}
                    onChangeText={setPhone}
                    keyboardType="phone-pad"
                  />
                </View>
                <View style={styles.authButton}>
                  <AuthButton
                    title="המשך"
                    onPress={() => {
                      updateUser();
                      router.replace("/welcome");
                    }}
                    variant="primary"
                    textStyle="text-xl"
                  />
                </View>
              </View>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  infoContainer: {
    rowGap: 60,
    marginTop: 20,
  },
  innerInfoContainer: {
    rowGap: 50,
    marginRight: 20,
  },
  innerContainer: {
    columnGap: 30,
  },
  maleFemaleContainer: {
    columnGap: 50,
  },
  maleContainer: {
    columnGap: 10,
  },
  physicalContianer: {
    columnGap: 15,
  },
  jointInnerContainer: {
    columnGap: 15,
  },
  jointContianer: {
    columnGap: 35,
  },
  chronicInnerContainer: {
    columnGap: 35,
  },
  inputButonContainer: {
    rowGap: 20,
  },
  phoneInput: {
    width: "90%",
  },
  authButton: {
    width: "90%",
  },
});
