import { auth, db } from '@/lib/firebase';
import { AuthService } from '@/services/auth.service';
import { FavoriteLesson } from '@/types';
import { User as FirebaseUser, onAuthStateChanged } from 'firebase/auth';
import { collection, doc, getDoc, getDocs } from 'firebase/firestore';
import React, { createContext, useContext, useEffect, useState } from 'react';

type User = FirebaseUser & {
  username?: string;
  favoriteLessons?: FavoriteLesson[];
  isAdmin?: boolean;
  phone?: string | null;
};

type UserSummary = {
  uid: string;
  email: string | null;
  displayName: string | null;
  phoneNumber: string | null;
  photoURL: string | null;
  emailVerified: boolean;
  isAnonymous: boolean;
  metadata: {
    creationTime: string | undefined;
    lastSignInTime: string | undefined;
  };
  username?: string;
  favoriteLessons?: FavoriteLesson[];
  isAdmin?: boolean;
  phone?: string | null;
};

interface AuthContextType {
  user: User | null;
  setUser: React.Dispatch<React.SetStateAction<User | null>>;
  isLoading: boolean;
  isAuthenticated: boolean;
  isAdmin: boolean;
  logout: () => Promise<void>;
  refreshUserData: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  setUser: () => {},
  isLoading: true,
  isAuthenticated: false,
  isAdmin: false,
  logout: async () => {},
  refreshUserData: async () => {},
});

export function useAuth() {
  return useContext(AuthContext);
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  console.log("🚀 ~ AuthProvider ~ user:", user)
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      try {
        if (firebaseUser !== null) {
          const enhancedUser = await fetchUserData(firebaseUser);
          setUser(enhancedUser);
        } else {
          setUser(null);
        }
      } catch (error) {
        console.error('Auth state change error:', error);
        setUser(null);
      } finally {
        setIsLoading(false);
      }
    });

    return unsubscribe;
  }, []);

  const fetchUserData = async (firebaseUser: FirebaseUser): Promise<User> => {
    try {
      const userDocRef = doc(db, 'users', firebaseUser.uid);
      const userDoc = await getDoc(userDocRef);

      const favoriteLessonsRef = collection(db, 'users', firebaseUser.uid, 'favoriteLessons');
      const favoriteLessonsSnapshot = await getDocs(favoriteLessonsRef);
      
      if (userDoc.exists()) {
        const userData = userDoc.data();
        console.log("🚀 ~ fetchUserData ~ userData:", userData)
        const favoriteLessons = favoriteLessonsSnapshot.docs.map(doc => doc.data())
        const simplifiedUser = getUserSummary(firebaseUser as User);
        
        const enhancedUser = {
          ...simplifiedUser,
          username: userData?.username,
          favoriteLessons,
          isAdmin: userData?.isAdmin || false,
          phone: userData?.phone || simplifiedUser.phoneNumber || null,
        } as unknown as User; 
        
        console.log("🚀 ~ fetchUserData ~ enhancedUser:", enhancedUser)
        return enhancedUser;
      }
      
      return firebaseUser as User;
    } catch (error) {
      console.error('Error fetching user data:', error);
      return firebaseUser as User;
    }
  };

  const getUserSummary = (user: FirebaseUser | User): UserSummary => {
    return {
      uid: user.uid,
      email: user.email,
      displayName: user.displayName,
      phoneNumber: user.phoneNumber,
      photoURL: user.photoURL,
      emailVerified: user.emailVerified,
      isAnonymous: user.isAnonymous,
      metadata: {
        creationTime: user.metadata.creationTime,
        lastSignInTime: user.metadata.lastSignInTime
      },
      username: (user as User).username,
      favoriteLessons: (user as User).favoriteLessons,
      isAdmin: (user as User).isAdmin,
      phone: (user as User).phone ?? user.phoneNumber
    };
  };

  const refreshUserData = async () => {
    if (!auth.currentUser) return;
    
    try {
      const updatedUser = await fetchUserData(auth.currentUser);
      setUser(updatedUser);
    } catch (error) {
      console.error('Error refreshing user data:', error);
    }
  };

  const logout = async () => {
    try {
      const result = await AuthService.signOut();
      if (result.success) {
        setUser(null);
      } else {
        console.error('Error signing out:', result.error);
      }
    } catch (error) {
      console.error('Error signing out:', error);
    }
  };

  const value = {
    user,
    setUser,
    isAdmin: user?.isAdmin || false,
    isLoading,
    isAuthenticated: user !== null,
    logout,
    refreshUserData,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
