// Firebase configuration
// Note: Firebase SDK is not installed due to disk space constraints
// This is a placeholder configuration that can be enabled when Firebase is installed

export const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY || '',
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN || '',
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || '',
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET || '',
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || '',
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID || '',
};

// Mock Firebase app for development without Firebase SDK
export const mockFirebaseApp = {
  name: '[DEFAULT]',
  options: firebaseConfig,
};

// Check if Firebase is properly configured
export const isFirebaseConfigured = () => {
  return !!(
    firebaseConfig.apiKey &&
    firebaseConfig.authDomain &&
    firebaseConfig.projectId
  );
};

/*
// Uncomment when Firebase is installed:

import { initializeApp, getApps, getApp } from 'firebase/app';

export const firebaseApp = !getApps().length 
  ? initializeApp(firebaseConfig) 
  : getApp();
*/

