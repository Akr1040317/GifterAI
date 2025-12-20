'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { 
  signInWithPopup, 
  GoogleAuthProvider, 
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  sendSignInLinkToEmail,
  isSignInWithEmailLink,
  signInWithEmailLink,
  signOut as firebaseSignOut,
  onAuthStateChanged,
  User as FirebaseUser
} from 'firebase/auth';
import { doc, setDoc, getDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db } from './config';

// Types
export interface User {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
  createdAt?: string;
}

interface AuthState {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  error: string | null;
}

interface AuthActions {
  signInWithGoogle: () => Promise<void>;
  signInWithEmail: (email: string, password: string) => Promise<void>;
  signUpWithEmail: (email: string, password: string) => Promise<void>;
  sendMagicLink: (email: string) => Promise<void>;
  completeMagicLinkSignIn: (email: string) => Promise<void>;
  signOut: () => Promise<void>;
  setUser: (user: User | null) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  initAuthListener: () => () => void;
}

type AuthStore = AuthState & AuthActions;

// Google Auth Provider
const googleProvider = new GoogleAuthProvider();

// Action code settings for magic link
const actionCodeSettings = {
  url: typeof window !== 'undefined' ? `${window.location.origin}/auth/callback` : 'http://localhost:3000/auth/callback',
  handleCodeInApp: true,
};

// Helper to convert Firebase User to our User type
const formatUser = (firebaseUser: FirebaseUser): User => ({
  uid: firebaseUser.uid,
  email: firebaseUser.email,
  displayName: firebaseUser.displayName,
  photoURL: firebaseUser.photoURL,
});

// Helper to save user to Firestore
const saveUserToFirestore = async (user: User, additionalData?: Record<string, unknown>) => {
  const userRef = doc(db, 'users', user.uid);
  const userSnap = await getDoc(userRef);
  
  if (!userSnap.exists()) {
    // New user - create document
    await setDoc(userRef, {
      email: user.email,
      displayName: user.displayName,
      photoURL: user.photoURL,
      createdAt: serverTimestamp(),
      ...additionalData,
    });
  } else {
    // Existing user - update last login
    await setDoc(userRef, {
      lastLoginAt: serverTimestamp(),
    }, { merge: true });
  }
};

// Create the auth store
export const useAuthStore = create<AuthStore>()(
  persist(
    (set, get) => ({
      // State
      user: null,
      isLoading: true,
      isAuthenticated: false,
      error: null,

      // Actions
      setUser: (user) => set({ 
        user, 
        isAuthenticated: !!user,
        isLoading: false 
      }),
      
      setLoading: (isLoading) => set({ isLoading }),
      
      setError: (error) => set({ error }),

      // Initialize auth state listener
      initAuthListener: () => {
        const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
          if (firebaseUser) {
            const user = formatUser(firebaseUser);
            set({ user, isAuthenticated: true, isLoading: false });
          } else {
            set({ user: null, isAuthenticated: false, isLoading: false });
          }
        });
        return unsubscribe;
      },

      // Google Sign In
      signInWithGoogle: async () => {
        set({ isLoading: true, error: null });
        try {
          const result = await signInWithPopup(auth, googleProvider);
          const user = formatUser(result.user);
          
          // Save to Firestore
          await saveUserToFirestore(user, {
            signInMethod: 'google',
          });
          
          set({ user, isAuthenticated: true, isLoading: false });
        } catch (error: unknown) {
          const errorMessage = error instanceof Error ? error.message : 'Failed to sign in with Google';
          set({ error: errorMessage, isLoading: false });
          throw error;
        }
      },

      // Email/Password Sign In
      signInWithEmail: async (email: string, password: string) => {
        set({ isLoading: true, error: null });
        try {
          const result = await signInWithEmailAndPassword(auth, email, password);
          const user = formatUser(result.user);
          
          await saveUserToFirestore(user);
          
          set({ user, isAuthenticated: true, isLoading: false });
        } catch (error: unknown) {
          const errorMessage = error instanceof Error ? error.message : 'Failed to sign in';
          set({ error: errorMessage, isLoading: false });
          throw error;
        }
      },

      // Email/Password Sign Up
      signUpWithEmail: async (email: string, password: string) => {
        set({ isLoading: true, error: null });
        try {
          const result = await createUserWithEmailAndPassword(auth, email, password);
          const user = formatUser(result.user);
          
          await saveUserToFirestore(user, {
            signInMethod: 'email',
          });
          
          set({ user, isAuthenticated: true, isLoading: false });
        } catch (error: unknown) {
          const errorMessage = error instanceof Error ? error.message : 'Failed to create account';
          set({ error: errorMessage, isLoading: false });
          throw error;
        }
      },

      // Send Magic Link
      sendMagicLink: async (email: string) => {
        set({ isLoading: true, error: null });
        try {
          await sendSignInLinkToEmail(auth, email, actionCodeSettings);
          // Save email to localStorage for completing sign-in
          if (typeof window !== 'undefined') {
            window.localStorage.setItem('emailForSignIn', email);
          }
          set({ isLoading: false });
        } catch (error: unknown) {
          const errorMessage = error instanceof Error ? error.message : 'Failed to send magic link';
          set({ error: errorMessage, isLoading: false });
          throw error;
        }
      },

      // Complete Magic Link Sign In
      completeMagicLinkSignIn: async (email: string) => {
        set({ isLoading: true, error: null });
        try {
          if (typeof window !== 'undefined' && isSignInWithEmailLink(auth, window.location.href)) {
            const result = await signInWithEmailLink(auth, email, window.location.href);
            const user = formatUser(result.user);
            
            await saveUserToFirestore(user, {
              signInMethod: 'magic_link',
            });
            
            // Clear stored email
            window.localStorage.removeItem('emailForSignIn');
            
            set({ user, isAuthenticated: true, isLoading: false });
          }
        } catch (error: unknown) {
          const errorMessage = error instanceof Error ? error.message : 'Failed to complete sign in';
          set({ error: errorMessage, isLoading: false });
          throw error;
        }
      },

      // Sign Out
      signOut: async () => {
        set({ isLoading: true, error: null });
        try {
          await firebaseSignOut(auth);
          set({ user: null, isAuthenticated: false, isLoading: false });
        } catch (error: unknown) {
          const errorMessage = error instanceof Error ? error.message : 'Failed to sign out';
          set({ error: errorMessage, isLoading: false });
          throw error;
        }
      },
    }),
    {
      name: 'giftcart-auth',
      partialize: (state) => ({ 
        user: state.user,
        isAuthenticated: state.isAuthenticated 
      }),
    }
  )
);
