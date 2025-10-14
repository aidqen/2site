// Import the functions you need from the SDKs you need
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getApps, initializeApp } from "firebase/app";
import { getReactNativePersistence, initializeAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyC2seqrC_JuTGe7ccvd3FSk6aOebxUmqyU",
  authDomain: "dafna-caspi.firebaseapp.com",
  projectId: "dafna-caspi",
  storageBucket: "dafna-caspi.firebasestorage.app",
  messagingSenderId: "940099451051",
  appId: "1:940099451051:web:aff964a59b3e6b59fddfee",
  measurementId: "G-NCZTZYDJ24"
};

// Initialize Firebase
let app;
if (getApps().length === 0) {
  app = initializeApp(firebaseConfig);
} else {
  app = getApps()[0];
}

// Initialize Auth with persistence
export const auth = initializeAuth(app, {
  persistence: getReactNativePersistence(AsyncStorage)
});

// Initialize Firestore
export const db = getFirestore(app);

export default app;