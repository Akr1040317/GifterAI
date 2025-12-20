import { initializeApp, getApps } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getAnalytics, isSupported } from 'firebase/analytics';

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyDPnZcre7Es-LotJ6Zi04nICeHZjINZbxU",
  authDomain: "giftcart-ai.firebaseapp.com",
  projectId: "giftcart-ai",
  storageBucket: "giftcart-ai.firebasestorage.app",
  messagingSenderId: "712715911516",
  appId: "1:712715911516:web:f05c29d75c811658a9c199",
  measurementId: "G-W3Z815GNLN"
};

// Initialize Firebase (prevent multiple initializations)
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];

// Initialize Firebase services
export const auth = getAuth(app);
export const db = getFirestore(app);

// Initialize Analytics (only in browser)
export const initAnalytics = async () => {
  if (typeof window !== 'undefined' && await isSupported()) {
    return getAnalytics(app);
  }
  return null;
};

export default app;
