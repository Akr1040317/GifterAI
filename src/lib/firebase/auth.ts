// Firebase Auth utilities
// Note: Firebase SDK is not installed due to disk space constraints
// Using mock auth state for development

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

// User type
export interface User {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
  emailVerified: boolean;
}

// Auth state
interface AuthState {
  user: User | null;
  isLoading: boolean;
  error: string | null;
  
  // Actions
  signInWithGoogle: () => Promise<void>;
  signInWithEmailLink: (email: string) => Promise<void>;
  signOut: () => Promise<void>;
  setUser: (user: User | null) => void;
}

// Mock auth store (replace with real Firebase when installed)
export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      isLoading: false,
      error: null,

      signInWithGoogle: async () => {
        set({ isLoading: true, error: null });
        try {
          // Mock Google sign-in for development
          // In production, this will use Firebase Auth
          const mockUser: User = {
            uid: `user-${Date.now()}`,
            email: 'demo@example.com',
            displayName: 'Demo User',
            photoURL: null,
            emailVerified: true,
          };
          
          // Simulate network delay
          await new Promise((resolve) => setTimeout(resolve, 1000));
          
          set({ user: mockUser, isLoading: false });
        } catch (error) {
          set({ 
            error: error instanceof Error ? error.message : 'Failed to sign in', 
            isLoading: false 
          });
        }
      },

      signInWithEmailLink: async (email: string) => {
        set({ isLoading: true, error: null });
        try {
          // Mock email link sign-in for development
          const mockUser: User = {
            uid: `user-${Date.now()}`,
            email,
            displayName: email.split('@')[0],
            photoURL: null,
            emailVerified: true,
          };
          
          // Simulate network delay
          await new Promise((resolve) => setTimeout(resolve, 1000));
          
          set({ user: mockUser, isLoading: false });
        } catch (error) {
          set({ 
            error: error instanceof Error ? error.message : 'Failed to send email link', 
            isLoading: false 
          });
        }
      },

      signOut: async () => {
        set({ isLoading: true, error: null });
        try {
          // Simulate network delay
          await new Promise((resolve) => setTimeout(resolve, 500));
          set({ user: null, isLoading: false });
        } catch (error) {
          set({ 
            error: error instanceof Error ? error.message : 'Failed to sign out', 
            isLoading: false 
          });
        }
      },

      setUser: (user) => set({ user }),
    }),
    {
      name: 'giftcart-auth',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ user: state.user }),
    }
  )
);

// Hook to check if user is authenticated
export const useIsAuthenticated = () => {
  const user = useAuthStore((state) => state.user);
  return !!user;
};

// Hook to require authentication (for protected routes)
export const useRequireAuth = () => {
  const { user, isLoading } = useAuthStore();
  return { user, isLoading, isAuthenticated: !!user };
};

/*
// Uncomment when Firebase is installed:

import { 
  getAuth, 
  signInWithPopup, 
  GoogleAuthProvider,
  sendSignInLinkToEmail,
  isSignInWithEmailLink,
  signInWithEmailLink as firebaseSignInWithEmailLink,
  signOut as firebaseSignOut,
  onAuthStateChanged,
  User as FirebaseUser
} from 'firebase/auth';
import { firebaseApp } from './config';

export const auth = getAuth(firebaseApp);
const googleProvider = new GoogleAuthProvider();

export const signInWithGoogle = async () => {
  return signInWithPopup(auth, googleProvider);
};

export const sendEmailLink = async (email: string) => {
  const actionCodeSettings = {
    url: `${window.location.origin}/auth/verify`,
    handleCodeInApp: true,
  };
  await sendSignInLinkToEmail(auth, email, actionCodeSettings);
  localStorage.setItem('emailForSignIn', email);
};

export const completeEmailSignIn = async () => {
  if (isSignInWithEmailLink(auth, window.location.href)) {
    const email = localStorage.getItem('emailForSignIn');
    if (email) {
      await firebaseSignInWithEmailLink(auth, email, window.location.href);
      localStorage.removeItem('emailForSignIn');
    }
  }
};

export const signOut = () => firebaseSignOut(auth);

// Auth state listener
export const subscribeToAuthChanges = (callback: (user: FirebaseUser | null) => void) => {
  return onAuthStateChanged(auth, callback);
};
*/

