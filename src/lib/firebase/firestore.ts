// Firestore utilities
// Note: Firebase SDK is not installed due to disk space constraints
// Using mock data layer for development

import { Recipient } from '@/lib/types/onboarding';
import { NormalizedProduct, CartItem, RecommendationsByRecipient } from '@/lib/types/product';

// Firestore document types (matching the schema from the plan)
export interface UserDoc {
  createdAt: string;
  email: string;
  displayName: string | null;
  acquisitionSource: string;
  primaryIntent: string;
  planCount: number;
}

export interface RecipientDoc extends Recipient {
  createdAt: string;
  updatedAt: string;
}

export interface PlanDoc {
  status: 'draft' | 'ready' | 'purchased';
  recipientIds: string[];
  currency: 'USD';
  createdAt: string;
  updatedAt: string;
}

export interface RecommendationDoc {
  recipientId: string;
  generatedAt: string;
  items: NormalizedProduct[];
  lanes: {
    safe: string[];
    personalized: string[];
    unique: string[];
  };
}

export interface CartItemDoc {
  recipientId: string;
  product: NormalizedProduct;
  quantity: number;
  addedAt: string;
}

export interface EventDoc {
  eventName: string;
  payload: Record<string, unknown>;
  timestamp: string;
  userId?: string;
  sessionId: string;
}

// Mock data storage (in-memory for development)
const mockStorage = {
  users: new Map<string, UserDoc>(),
  recipients: new Map<string, RecipientDoc>(),
  plans: new Map<string, PlanDoc>(),
  recommendations: new Map<string, RecommendationDoc>(),
  cartItems: new Map<string, CartItemDoc>(),
  events: new Map<string, EventDoc>(),
};

// Session ID for anonymous event tracking
const getSessionId = () => {
  if (typeof window === 'undefined') return 'server';
  
  let sessionId = sessionStorage.getItem('giftcart-session-id');
  if (!sessionId) {
    sessionId = `session-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    sessionStorage.setItem('giftcart-session-id', sessionId);
  }
  return sessionId;
};

// User operations
export const createUser = async (
  uid: string, 
  email: string, 
  displayName: string | null,
  acquisitionSource: string,
  primaryIntent: string
): Promise<UserDoc> => {
  const user: UserDoc = {
    createdAt: new Date().toISOString(),
    email,
    displayName,
    acquisitionSource,
    primaryIntent,
    planCount: 0,
  };
  mockStorage.users.set(uid, user);
  return user;
};

export const getUser = async (uid: string): Promise<UserDoc | null> => {
  return mockStorage.users.get(uid) || null;
};

// Recipient operations
export const saveRecipient = async (
  uid: string,
  recipient: Recipient
): Promise<RecipientDoc> => {
  const doc: RecipientDoc = {
    ...recipient,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  mockStorage.recipients.set(`${uid}:${recipient.id}`, doc);
  return doc;
};

export const getRecipients = async (uid: string): Promise<RecipientDoc[]> => {
  const recipients: RecipientDoc[] = [];
  mockStorage.recipients.forEach((doc, key) => {
    if (key.startsWith(`${uid}:`)) {
      recipients.push(doc);
    }
  });
  return recipients;
};

// Plan operations
export const createPlan = async (
  uid: string,
  recipientIds: string[]
): Promise<{ planId: string; plan: PlanDoc }> => {
  const planId = `plan-${Date.now()}`;
  const plan: PlanDoc = {
    status: 'draft',
    recipientIds,
    currency: 'USD',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  mockStorage.plans.set(`${uid}:${planId}`, plan);
  
  // Update user plan count
  const user = mockStorage.users.get(uid);
  if (user) {
    user.planCount += 1;
    mockStorage.users.set(uid, user);
  }
  
  return { planId, plan };
};

export const getPlans = async (uid: string): Promise<Array<{ id: string; plan: PlanDoc }>> => {
  const plans: Array<{ id: string; plan: PlanDoc }> = [];
  mockStorage.plans.forEach((plan, key) => {
    if (key.startsWith(`${uid}:`)) {
      const planId = key.replace(`${uid}:`, '');
      plans.push({ id: planId, plan });
    }
  });
  return plans;
};

// Recommendations operations
export const saveRecommendations = async (
  uid: string,
  planId: string,
  recommendations: RecommendationsByRecipient
): Promise<void> => {
  Object.entries(recommendations).forEach(([recipientId, recs]) => {
    const doc: RecommendationDoc = {
      recipientId,
      generatedAt: recs.generatedAt,
      items: recs.items,
      lanes: recs.lanes,
    };
    mockStorage.recommendations.set(`${uid}:${planId}:${recipientId}`, doc);
  });
};

export const getRecommendations = async (
  uid: string,
  planId: string
): Promise<RecommendationsByRecipient> => {
  const recommendations: RecommendationsByRecipient = {};
  mockStorage.recommendations.forEach((doc, key) => {
    if (key.startsWith(`${uid}:${planId}:`)) {
      recommendations[doc.recipientId] = doc;
    }
  });
  return recommendations;
};

// Cart operations
export const saveCartItem = async (
  uid: string,
  planId: string,
  item: CartItem
): Promise<void> => {
  const doc: CartItemDoc = {
    recipientId: item.recipientId,
    product: item.product,
    quantity: item.quantity,
    addedAt: item.addedAt,
  };
  mockStorage.cartItems.set(`${uid}:${planId}:${item.id}`, doc);
};

export const getCartItems = async (
  uid: string,
  planId: string
): Promise<CartItem[]> => {
  const items: CartItem[] = [];
  mockStorage.cartItems.forEach((doc, key) => {
    if (key.startsWith(`${uid}:${planId}:`)) {
      const itemId = key.split(':')[2];
      items.push({
        id: itemId,
        recipientId: doc.recipientId,
        product: doc.product,
        quantity: doc.quantity,
        addedAt: doc.addedAt,
      });
    }
  });
  return items;
};

// Event tracking
export const trackEvent = async (
  eventName: string,
  payload: Record<string, unknown>,
  userId?: string
): Promise<void> => {
  const eventId = `event-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  const event: EventDoc = {
    eventName,
    payload,
    timestamp: new Date().toISOString(),
    userId,
    sessionId: getSessionId(),
  };
  mockStorage.events.set(eventId, event);
  
  // Also log to console in development
  if (process.env.NODE_ENV === 'development') {
    console.log('[Event]', eventName, payload);
  }
};

// Event types for type safety
export const EventNames = {
  ONBOARDING_STEP_VIEWED: 'onboarding_step_viewed',
  ONBOARDING_STEP_COMPLETED: 'onboarding_step_completed',
  RESULTS_VIEWED: 'results_viewed',
  SIGNUP_PROMPT_SHOWN: 'signup_prompt_shown',
  SIGNUP_COMPLETED: 'signup_completed',
  PRODUCT_CLICKED: 'product_clicked',
  CART_ITEM_ADDED: 'cart_item_added',
  CART_ITEM_REMOVED: 'cart_item_removed',
  FEEDBACK_GIVEN: 'feedback_given',
} as const;

/*
// Uncomment when Firebase is installed:

import { 
  getFirestore, 
  collection, 
  doc, 
  setDoc, 
  getDoc, 
  getDocs, 
  query, 
  where,
  addDoc,
  updateDoc,
  serverTimestamp
} from 'firebase/firestore';
import { firebaseApp } from './config';

export const db = getFirestore(firebaseApp);

// Collection references
export const usersRef = collection(db, 'users');
export const eventsRef = collection(db, 'events');

// Document helpers
export const getUserRef = (uid: string) => doc(db, 'users', uid);
export const getRecipientsRef = (uid: string) => collection(db, 'users', uid, 'recipients');
export const getPlansRef = (uid: string) => collection(db, 'users', uid, 'plans');
*/

