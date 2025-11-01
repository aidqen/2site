import { auth, db } from "@/lib/firebase";
import { GoogleSignin } from "@react-native-google-signin/google-signin";
import {
    createUserWithEmailAndPassword,
    FacebookAuthProvider,
    User as FirebaseUser,
    GoogleAuthProvider,
    sendPasswordResetEmail,
    signInWithCredential,
    signInWithEmailAndPassword,
    signOut,
} from "firebase/auth";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { AccessToken, LoginManager } from "react-native-fbsdk-next";

export interface UserData {
  username: string;
  email: string;
  favoriteLessons: any[];
  createdAt: number;
  isAdmin: boolean;
}

export class AuthService {
  private static googleConfigured = false;

  private static ensureGoogleConfigured() {
    if (this.googleConfigured) return;
    // Using the correct Web Client ID from google-services.json (client_type 3)
    GoogleSignin.configure({
      webClientId:
        "940099451051-pkk1ut9gqfl5ds4rs96irlh44si4rnkd.apps.googleusercontent.com",
      offlineAccess: false,
      forceCodeForRefreshToken: false,
    });
    this.googleConfigured = true;
  }
  // Email/Password Authentication
  static async signUpWithEmail(
    email: string,
    password: string,
    username: string
  ): Promise<{ success: boolean; user?: FirebaseUser; error?: string }> {
    try {
      const userCredential = await createUserWithEmailAndPassword(
        auth,
        email,
        password
      );

      const { uid } = userCredential.user;

      // Create user document in Firestore
      await setDoc(doc(db, "users", uid), {
        username,
        email,
        favoriteLessons: [],
        createdAt: Date.now(),
        isAdmin: false,
      });

      return { success: true, user: userCredential.user };
    } catch (error: any) {
      console.error("Sign up error:", error);
      let errorMessage = "Sign up failed. Please try again.";
      
      switch (error.code) {
        case "auth/email-already-in-use":
          errorMessage = "An account with this email already exists.";
          break;
        case "auth/invalid-email":
          errorMessage = "Invalid email address.";
          break;
        case "auth/weak-password":
          errorMessage = "Password is too weak.";
          break;
        case "auth/operation-not-allowed":
          errorMessage = "Email/password accounts are not enabled.";
          break;
      }
      
      return { success: false, error: errorMessage };
    }
  }

  static async signInWithEmail(
    email: string,
    password: string
  ): Promise<{ success: boolean; user?: FirebaseUser; error?: string }> {
    try {
      const result = await signInWithEmailAndPassword(auth, email, password);
      return { success: true, user: result.user };
    } catch (error: any) {
      console.error("Login error:", error);
      let errorMessage = "Login failed. Please try again.";
      
      switch (error.code) {
        case "auth/user-not-found":
          errorMessage = "No account found with this email address.";
          break;
        case "auth/wrong-password":
          errorMessage = "Incorrect password.";
          break;
        case "auth/invalid-email":
          errorMessage = "Invalid email address.";
          break;
        case "auth/user-disabled":
          errorMessage = "This account has been disabled.";
          break;
        case "auth/too-many-requests":
          errorMessage = "Too many failed attempts. Please try again later.";
          break;
      }
      
      return { success: false, error: errorMessage };
    }
  }

  // Password reset via email
  static async sendPasswordReset(email: string): Promise<{ success: boolean; error?: string }> {
    try {
      await sendPasswordResetEmail(auth, email, {
        // Use your Firebase hosting/auth domain so most email clients render a clickable HTTPS link
        url: "https://dafna-caspi.firebaseapp.com",
        handleCodeInApp: false,
      });
      return { success: true };
    } catch (error: any) {
      console.error("Password reset error:", error);
      let errorMessage = "Failed to send password reset email.";
      switch (error.code) {
        case "auth/invalid-email":
          errorMessage = "Invalid email address.";
          break;
        case "auth/user-not-found":
          errorMessage = "No account found with this email address.";
          break;
        case "auth/too-many-requests":
          errorMessage = "Too many requests. Try again later.";
          break;
      }
      return { success: false, error: errorMessage };
    }
  }

  // Google Authentication
  static async signInWithGoogle(): Promise<{ success: boolean; user?: FirebaseUser; error?: string }> {
    try {
      this.ensureGoogleConfigured();
      // Check if your device supports Google Play
      await GoogleSignin.hasPlayServices({
        showPlayServicesUpdateDialog: true,
      });
      
      // Get the user ID token
      const response = await GoogleSignin.signIn();
      
      if (response.type === "success" && response.data.idToken) {
        // Create a Google credential with the token
        const googleCredential = GoogleAuthProvider.credential(
          response.data.idToken
        );
        // Sign-in the user with the credential
        const result = await signInWithCredential(auth, googleCredential);
        
        // Create user document if it doesn't exist
        await this.createUserDocumentIfNotExists(result.user);
        
        return { success: true, user: result.user };
      } else {
        return { success: false, error: "Google Sign-In was cancelled or failed" };
      }
    } catch (error: any) {
      console.error("Google login error:", error);
      return { success: false, error: "Google sign in failed. Please try again." };
    }
  }

  // Facebook Authentication
  static async signInWithFacebook(): Promise<{ success: boolean; user?: FirebaseUser; error?: string }> {
    try {
      const res = await LoginManager.logInWithPermissions([
        "public_profile",
        "email",
      ]);
      
      if (res.isCancelled) {
        return { success: false, error: "Facebook login was cancelled" };
      }

      const data = await AccessToken.getCurrentAccessToken();
      if (!data?.accessToken) {
        return { success: false, error: "No access token received from Facebook" };
      }

      const cred = FacebookAuthProvider.credential(data.accessToken);
      const result = await signInWithCredential(auth, cred);
      
      // Create user document if it doesn't exist
      await this.createUserDocumentIfNotExists(result.user);
      
      return { success: true, user: result.user };
    } catch (error: any) {
      console.error("Facebook login error:", error);
      return { success: false, error: "Facebook login failed. Please try again." };
    }
  }

  // Helper method to create user document if it doesn't exist
  private static async createUserDocumentIfNotExists(user: FirebaseUser): Promise<void> {
    try {
      const userDocRef = doc(db, "users", user.uid);
      const userDoc = await getDoc(userDocRef);
      
      if (!userDoc.exists()) {
        await setDoc(userDocRef, {
          username: user.displayName || "User",
          email: user.email,
          favoriteLessons: [],
          createdAt: Date.now(),
          isAdmin: false,
        });
      }
    } catch (error) {
      console.error("Error creating user document:", error);
    }
  }

  // Sign out
  static async signOut(): Promise<{ success: boolean; error?: string }> {
    try {
      await signOut(auth);
      return { success: true };
    } catch (error: any) {
      console.error("Sign out error:", error);
      return { success: false, error: "Failed to sign out" };
    }
  }

  // Get current user
  static getCurrentUser(): FirebaseUser | null {
    return auth.currentUser;
  }
}
