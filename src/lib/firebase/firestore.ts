'use client';

import { 
  collection, 
  doc, 
  setDoc, 
  getDoc, 
  getDocs,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  serverTimestamp,
  Timestamp
} from 'firebase/firestore';
import { db } from './config';
import type { Recipient } from '@/lib/types/onboarding';
import type { NormalizedProduct, CartItem } from '@/lib/types/product';

// ============================================
// USER OPERATIONS
// ============================================

export interface UserProfile {
  email: string;
  displayName: string | null;
  photoURL: string | null;
  acquisitionSource?: string;
  primaryIntent?: string;
  planCount: number;
  createdAt: Timestamp;
  lastLoginAt?: Timestamp;
}

export const getUserProfile = async (uid: string): Promise<UserProfile | null> => {
  const userRef = doc(db, 'users', uid);
  const userSnap = await getDoc(userRef);
  
  if (userSnap.exists()) {
    return userSnap.data() as UserProfile;
  }
  return null;
};

export const updateUserProfile = async (uid: string, data: Partial<UserProfile>) => {
  const userRef = doc(db, 'users', uid);
  await updateDoc(userRef, {
    ...data,
    updatedAt: serverTimestamp(),
  });
};

// ============================================
// RECIPIENT OPERATIONS
// ============================================

export interface FirestoreRecipient extends Omit<Recipient, 'id'> {
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export const saveRecipient = async (uid: string, recipient: Recipient) => {
  const recipientRef = doc(db, 'users', uid, 'recipients', recipient.id);
  await setDoc(recipientRef, {
    name: recipient.name,
    relationship: recipient.relationship,
    ageRange: recipient.ageRange,
    vibeTags: recipient.vibeTags,
    interests: recipient.interests,
    avoidConstraints: recipient.avoidConstraints,
    sliders: recipient.sliders,
    budgetCents: recipient.budgetCents,
    needByDate: recipient.needByDate,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
};

export const getRecipients = async (uid: string): Promise<Recipient[]> => {
  const recipientsRef = collection(db, 'users', uid, 'recipients');
  const q = query(recipientsRef, orderBy('createdAt', 'desc'));
  const snapshot = await getDocs(q);
  
  return snapshot.docs.map(doc => ({
    id: doc.id,
    ...doc.data(),
  })) as Recipient[];
};

export const deleteRecipient = async (uid: string, recipientId: string) => {
  const recipientRef = doc(db, 'users', uid, 'recipients', recipientId);
  await deleteDoc(recipientRef);
};

// ============================================
// PLAN OPERATIONS
// ============================================

export interface Plan {
  id: string;
  status: 'draft' | 'ready' | 'purchased';
  recipientIds: string[];
  currency: 'USD';
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export const createPlan = async (uid: string, recipientIds: string[]): Promise<string> => {
  const plansRef = collection(db, 'users', uid, 'plans');
  const planDoc = doc(plansRef);
  
  await setDoc(planDoc, {
    status: 'draft',
    recipientIds,
    currency: 'USD',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  
  return planDoc.id;
};

export const getPlan = async (uid: string, planId: string): Promise<Plan | null> => {
  const planRef = doc(db, 'users', uid, 'plans', planId);
  const planSnap = await getDoc(planRef);
  
  if (planSnap.exists()) {
    return { id: planSnap.id, ...planSnap.data() } as Plan;
  }
  return null;
};

export const getPlans = async (uid: string): Promise<Plan[]> => {
  const plansRef = collection(db, 'users', uid, 'plans');
  const q = query(plansRef, orderBy('createdAt', 'desc'));
  const snapshot = await getDocs(q);
  
  return snapshot.docs.map(doc => ({
    id: doc.id,
    ...doc.data(),
  })) as Plan[];
};

export const updatePlanStatus = async (uid: string, planId: string, status: Plan['status']) => {
  const planRef = doc(db, 'users', uid, 'plans', planId);
  await updateDoc(planRef, {
    status,
    updatedAt: serverTimestamp(),
  });
};

// ============================================
// RECOMMENDATIONS OPERATIONS
// ============================================

export interface Recommendation {
  id: string;
  recipientId: string;
  generatedAt: Timestamp;
  items: NormalizedProduct[];
  lanes: {
    safe: string[];
    personalized: string[];
    unique: string[];
  };
}

export const saveRecommendations = async (
  uid: string, 
  planId: string, 
  recipientId: string,
  items: NormalizedProduct[],
  lanes: Recommendation['lanes']
) => {
  const recsRef = collection(db, 'users', uid, 'plans', planId, 'recommendations');
  const recDoc = doc(recsRef);
  
  await setDoc(recDoc, {
    recipientId,
    generatedAt: serverTimestamp(),
    items,
    lanes,
  });
  
  return recDoc.id;
};

export const getRecommendations = async (uid: string, planId: string): Promise<Recommendation[]> => {
  const recsRef = collection(db, 'users', uid, 'plans', planId, 'recommendations');
  const snapshot = await getDocs(recsRef);
  
  return snapshot.docs.map(doc => ({
    id: doc.id,
    ...doc.data(),
  })) as Recommendation[];
};

export const getRecommendationsByRecipient = async (
  uid: string, 
  planId: string, 
  recipientId: string
): Promise<Recommendation[]> => {
  const recsRef = collection(db, 'users', uid, 'plans', planId, 'recommendations');
  const q = query(recsRef, where('recipientId', '==', recipientId));
  const snapshot = await getDocs(q);
  
  return snapshot.docs.map(doc => ({
    id: doc.id,
    ...doc.data(),
  })) as Recommendation[];
};

// ============================================
// CART OPERATIONS
// ============================================

export interface FirestoreCartItem {
  recipientId: string;
  product: NormalizedProduct;
  quantity: number;
  addedAt: Timestamp;
}

export const addToCart = async (
  uid: string, 
  planId: string, 
  recipientId: string,
  product: NormalizedProduct,
  quantity: number = 1
) => {
  const cartRef = collection(db, 'users', uid, 'plans', planId, 'cart');
  const cartItemDoc = doc(cartRef);
  
  await setDoc(cartItemDoc, {
    recipientId,
    product,
    quantity,
    addedAt: serverTimestamp(),
  });
  
  return cartItemDoc.id;
};

export const getCartItems = async (uid: string, planId: string): Promise<CartItem[]> => {
  const cartRef = collection(db, 'users', uid, 'plans', planId, 'cart');
  const snapshot = await getDocs(cartRef);
  
  return snapshot.docs.map(doc => {
    const data = doc.data() as FirestoreCartItem;
    return {
      id: doc.id,
      recipientId: data.recipientId,
      product: data.product,
      quantity: data.quantity,
      addedAt: data.addedAt?.toDate?.()?.toISOString() || new Date().toISOString(),
    };
  });
};

export const updateCartItemQuantity = async (
  uid: string, 
  planId: string, 
  cartItemId: string, 
  quantity: number
) => {
  const cartItemRef = doc(db, 'users', uid, 'plans', planId, 'cart', cartItemId);
  await updateDoc(cartItemRef, { quantity });
};

export const removeFromCart = async (uid: string, planId: string, cartItemId: string) => {
  const cartItemRef = doc(db, 'users', uid, 'plans', planId, 'cart', cartItemId);
  await deleteDoc(cartItemRef);
};

// ============================================
// EVENTS TRACKING
// ============================================

export type EventName = 
  | 'onboarding_step_viewed'
  | 'onboarding_step_completed'
  | 'results_viewed'
  | 'signup_prompt_shown'
  | 'signup_completed'
  | 'product_clicked'
  | 'cart_item_added';

export const trackEvent = async (
  eventName: EventName, 
  payload: Record<string, unknown>,
  uid?: string
) => {
  const eventsRef = uid 
    ? collection(db, 'users', uid, 'events')
    : collection(db, 'events');
  
  const eventDoc = doc(eventsRef);
  
  await setDoc(eventDoc, {
    eventName,
    payload,
    timestamp: serverTimestamp(),
    ...(uid ? {} : { anonymous: true }),
  });
  
  return eventDoc.id;
};

// ============================================
// SYNC ONBOARDING STATE
// ============================================

export const syncOnboardingToFirestore = async (
  uid: string,
  recipients: Recipient[],
  cart: CartItem[],
  acquisitionSource?: string,
  primaryIntent?: string
) => {
  // Update user profile with acquisition data
  if (acquisitionSource || primaryIntent) {
    await updateUserProfile(uid, {
      acquisitionSource,
      primaryIntent,
      planCount: 1,
    });
  }
  
  // Save all recipients
  for (const recipient of recipients) {
    await saveRecipient(uid, recipient);
  }
  
  // Create a plan with all recipient IDs
  const recipientIds = recipients.map(r => r.id);
  const planId = await createPlan(uid, recipientIds);
  
  // Save cart items to the plan
  for (const item of cart) {
    await addToCart(uid, planId, item.recipientId, item.product, item.quantity);
  }
  
  return planId;
};
