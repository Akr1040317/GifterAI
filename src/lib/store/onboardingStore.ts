import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import {
  OnboardingState,
  Recipient,
  Occasion,
  AcquisitionSource,
  RecipientCount,
  createRecipient,
  getRecipientCountNumber,
  PreferenceSliders,
  VibeTag,
  AvoidConstraint,
} from '@/lib/types/onboarding';
import { RecommendationsByRecipient, CartItem, Cart } from '@/lib/types/product';

interface OnboardingStore extends OnboardingState {
  // Recommendations (stored after generation)
  recommendations: RecommendationsByRecipient | null;
  isGenerating: boolean;
  
  // Cart
  cart: Cart;
  
  // Feedback (thumbs up/down)
  feedback: Record<string, 'up' | 'down'>;
  
  // Actions - Navigation
  setCurrentStep: (step: number) => void;
  completeStep: (step: number) => void;
  
  // Actions - Step 2
  setOccasion: (occasion: Occasion) => void;
  setAcquisitionSource: (source: AcquisitionSource) => void;
  setIsPrimeMember: (isPrime: boolean) => void;
  
  // Actions - Step 3
  setRecipientCount: (count: RecipientCount) => void;
  
  // Actions - Step 4 (Recipient builder)
  addRecipient: () => void;
  removeRecipient: (id: string) => void;
  updateRecipient: (id: string, updates: Partial<Recipient>) => void;
  setCurrentRecipientIndex: (index: number) => void;
  
  // Actions - Step 5 (Budget + need-by)
  setRecipientBudget: (recipientId: string, budgetCents: number) => void;
  setRecipientNeedBy: (recipientId: string, date: string) => void;
  
  // Actions - Step 6 (Interests + avoids)
  addRecipientInterest: (recipientId: string, interest: string) => void;
  removeRecipientInterest: (recipientId: string, interest: string) => void;
  toggleRecipientVibe: (recipientId: string, vibe: VibeTag) => void;
  toggleRecipientAvoid: (recipientId: string, constraint: AvoidConstraint) => void;
  
  // Actions - Step 7 (Sliders)
  setRecipientSliders: (recipientId: string, sliders: Partial<PreferenceSliders>) => void;
  
  // Actions - Recommendations
  setRecommendations: (recommendations: RecommendationsByRecipient) => void;
  setIsGenerating: (isGenerating: boolean) => void;
  
  // Actions - Cart
  addToCart: (recipientId: string, productId: string) => void;
  removeFromCart: (cartItemId: string) => void;
  updateCartItemQuantity: (cartItemId: string, quantity: number) => void;
  clearCart: () => void;
  
  // Actions - Feedback
  setFeedback: (productId: string, feedback: 'up' | 'down') => void;
  clearFeedback: (productId: string) => void;
  
  // Actions - Reset
  reset: () => void;
}

const initialState: OnboardingState = {
  occasion: '',
  acquisitionSource: '',
  isPrimeMember: null,
  recipientCount: '',
  recipients: [],
  currentRecipientIndex: 0,
  completedSteps: [],
  currentStep: 1,
  startedAt: null,
  lastUpdatedAt: null,
};

const initialCart: Cart = {
  items: [],
  totalCents: 0,
  itemCount: 0,
};

function calculateCartTotals(items: CartItem[]): { totalCents: number; itemCount: number } {
  return items.reduce(
    (acc, item) => ({
      totalCents: acc.totalCents + item.product.price.amountCents * item.quantity,
      itemCount: acc.itemCount + item.quantity,
    }),
    { totalCents: 0, itemCount: 0 }
  );
}

export const useOnboardingStore = create<OnboardingStore>()(
  persist(
    (set, get) => ({
      ...initialState,
      recommendations: null,
      isGenerating: false,
      cart: initialCart,
      feedback: {},
      
      // Navigation
      setCurrentStep: (step) =>
        set({
          currentStep: step,
          lastUpdatedAt: new Date().toISOString(),
        }),
      
      completeStep: (step) =>
        set((state) => ({
          completedSteps: state.completedSteps.includes(step)
            ? state.completedSteps
            : [...state.completedSteps, step],
          lastUpdatedAt: new Date().toISOString(),
        })),
      
      // Step 2
      setOccasion: (occasion) =>
        set({
          occasion,
          startedAt: get().startedAt || new Date().toISOString(),
          lastUpdatedAt: new Date().toISOString(),
        }),
      
      setAcquisitionSource: (acquisitionSource) =>
        set({
          acquisitionSource,
          lastUpdatedAt: new Date().toISOString(),
        }),
      
      setIsPrimeMember: (isPrime) =>
        set({
          isPrimeMember: isPrime,
          lastUpdatedAt: new Date().toISOString(),
        }),
      
      // Step 3
      setRecipientCount: (recipientCount) => {
        const count = getRecipientCountNumber(recipientCount);
        const currentRecipients = get().recipients;
        
        // Initialize recipients array based on count
        let newRecipients: Recipient[];
        if (currentRecipients.length < count) {
          // Add more recipients
          newRecipients = [...currentRecipients];
          for (let i = currentRecipients.length; i < count; i++) {
            newRecipients.push(createRecipient(`recipient-${i + 1}-${Date.now()}`));
          }
        } else if (currentRecipients.length > count) {
          // Trim recipients
          newRecipients = currentRecipients.slice(0, count);
        } else {
          newRecipients = currentRecipients;
        }
        
        // If no recipients exist, create at least one
        if (newRecipients.length === 0) {
          newRecipients = [createRecipient(`recipient-1-${Date.now()}`)];
        }
        
        set({
          recipientCount,
          recipients: newRecipients,
          currentRecipientIndex: 0,
          lastUpdatedAt: new Date().toISOString(),
        });
      },
      
      // Step 4 - Recipient builder
      addRecipient: () =>
        set((state) => ({
          recipients: [
            ...state.recipients,
            createRecipient(`recipient-${state.recipients.length + 1}-${Date.now()}`),
          ],
          lastUpdatedAt: new Date().toISOString(),
        })),
      
      removeRecipient: (id) =>
        set((state) => {
          const newRecipients = state.recipients.filter((r) => r.id !== id);
          return {
            recipients: newRecipients,
            currentRecipientIndex: Math.min(
              state.currentRecipientIndex,
              Math.max(0, newRecipients.length - 1)
            ),
            lastUpdatedAt: new Date().toISOString(),
          };
        }),
      
      updateRecipient: (id, updates) =>
        set((state) => ({
          recipients: state.recipients.map((r) =>
            r.id === id ? { ...r, ...updates } : r
          ),
          lastUpdatedAt: new Date().toISOString(),
        })),
      
      setCurrentRecipientIndex: (index) =>
        set({
          currentRecipientIndex: index,
          lastUpdatedAt: new Date().toISOString(),
        }),
      
      // Step 5 - Budget + need-by
      setRecipientBudget: (recipientId, budgetCents) =>
        set((state) => ({
          recipients: state.recipients.map((r) =>
            r.id === recipientId ? { ...r, budgetCents } : r
          ),
          lastUpdatedAt: new Date().toISOString(),
        })),
      
      setRecipientNeedBy: (recipientId, needByDate) =>
        set((state) => ({
          recipients: state.recipients.map((r) =>
            r.id === recipientId ? { ...r, needByDate } : r
          ),
          lastUpdatedAt: new Date().toISOString(),
        })),
      
      // Step 6 - Interests + avoids
      addRecipientInterest: (recipientId, interest) =>
        set((state) => ({
          recipients: state.recipients.map((r) =>
            r.id === recipientId && !r.interests.includes(interest)
              ? { ...r, interests: [...r.interests, interest] }
              : r
          ),
          lastUpdatedAt: new Date().toISOString(),
        })),
      
      removeRecipientInterest: (recipientId, interest) =>
        set((state) => ({
          recipients: state.recipients.map((r) =>
            r.id === recipientId
              ? { ...r, interests: r.interests.filter((i) => i !== interest) }
              : r
          ),
          lastUpdatedAt: new Date().toISOString(),
        })),
      
      toggleRecipientVibe: (recipientId, vibe) =>
        set((state) => ({
          recipients: state.recipients.map((r) => {
            if (r.id !== recipientId) return r;
            const hasVibe = r.vibeTags.includes(vibe);
            return {
              ...r,
              vibeTags: hasVibe
                ? r.vibeTags.filter((v) => v !== vibe)
                : [...r.vibeTags, vibe],
            };
          }),
          lastUpdatedAt: new Date().toISOString(),
        })),
      
      toggleRecipientAvoid: (recipientId, constraint) =>
        set((state) => ({
          recipients: state.recipients.map((r) => {
            if (r.id !== recipientId) return r;
            const hasConstraint = r.avoidConstraints.includes(constraint);
            return {
              ...r,
              avoidConstraints: hasConstraint
                ? r.avoidConstraints.filter((c) => c !== constraint)
                : [...r.avoidConstraints, constraint],
            };
          }),
          lastUpdatedAt: new Date().toISOString(),
        })),
      
      // Step 7 - Sliders
      setRecipientSliders: (recipientId, sliders) =>
        set((state) => ({
          recipients: state.recipients.map((r) =>
            r.id === recipientId
              ? { ...r, sliders: { ...r.sliders, ...sliders } }
              : r
          ),
          lastUpdatedAt: new Date().toISOString(),
        })),
      
      // Recommendations
      setRecommendations: (recommendations) =>
        set({
          recommendations,
          lastUpdatedAt: new Date().toISOString(),
        }),
      
      setIsGenerating: (isGenerating) => set({ isGenerating }),
      
      // Cart
      addToCart: (recipientId, productId) => {
        const { recommendations, cart } = get();
        if (!recommendations) return;
        
        // Find the product in recommendations
        const recipientRecs = Object.values(recommendations).find(
          (r) => r.recipientId === recipientId
        );
        if (!recipientRecs) return;
        
        const product = recipientRecs.items.find((p) => p.id === productId);
        if (!product) return;
        
        // Check if already in cart
        const existingItem = cart.items.find(
          (item) => item.product.id === productId && item.recipientId === recipientId
        );
        
        if (existingItem) {
          // Increment quantity
          const newItems = cart.items.map((item) =>
            item.id === existingItem.id
              ? { ...item, quantity: item.quantity + 1 }
              : item
          );
          const totals = calculateCartTotals(newItems);
          set({ cart: { items: newItems, ...totals } });
        } else {
          // Add new item
          const newItem: CartItem = {
            id: `cart-${Date.now()}`,
            recipientId,
            product,
            quantity: 1,
            addedAt: new Date().toISOString(),
          };
          const newItems = [...cart.items, newItem];
          const totals = calculateCartTotals(newItems);
          set({ cart: { items: newItems, ...totals } });
        }
      },
      
      removeFromCart: (cartItemId) =>
        set((state) => {
          const newItems = state.cart.items.filter((item) => item.id !== cartItemId);
          const totals = calculateCartTotals(newItems);
          return { cart: { items: newItems, ...totals } };
        }),
      
      updateCartItemQuantity: (cartItemId, quantity) =>
        set((state) => {
          if (quantity <= 0) {
            const newItems = state.cart.items.filter((item) => item.id !== cartItemId);
            const totals = calculateCartTotals(newItems);
            return { cart: { items: newItems, ...totals } };
          }
          const newItems = state.cart.items.map((item) =>
            item.id === cartItemId ? { ...item, quantity } : item
          );
          const totals = calculateCartTotals(newItems);
          return { cart: { items: newItems, ...totals } };
        }),
      
      clearCart: () => set({ cart: initialCart }),
      
      // Feedback
      setFeedback: (productId, feedback) =>
        set((state) => ({
          feedback: { ...state.feedback, [productId]: feedback },
        })),
      
      clearFeedback: (productId) =>
        set((state) => {
          const newFeedback = { ...state.feedback };
          delete newFeedback[productId];
          return { feedback: newFeedback };
        }),
      
      // Reset
      reset: () =>
        set({
          ...initialState,
          recommendations: null,
          isGenerating: false,
          cart: initialCart,
          feedback: {},
        }),
    }),
    {
      name: 'giftcart-onboarding',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        // Persist everything except isGenerating
        occasion: state.occasion,
        acquisitionSource: state.acquisitionSource,
        recipientCount: state.recipientCount,
        recipients: state.recipients,
        currentRecipientIndex: state.currentRecipientIndex,
        completedSteps: state.completedSteps,
        currentStep: state.currentStep,
        startedAt: state.startedAt,
        lastUpdatedAt: state.lastUpdatedAt,
        recommendations: state.recommendations,
        cart: state.cart,
        feedback: state.feedback,
      }),
    }
  )
);

// Selectors
export const selectCurrentRecipient = (state: OnboardingStore): Recipient | undefined =>
  state.recipients[state.currentRecipientIndex];

export const selectIsStepComplete = (state: OnboardingStore, step: number): boolean =>
  state.completedSteps.includes(step);

export const selectCanProceedFromStep = (state: OnboardingStore, step: number): boolean => {
  switch (step) {
    case 1:
      return true;
    case 2:
      return !!state.occasion && !!state.acquisitionSource && state.isPrimeMember !== null;
    case 3:
      return !!state.recipientCount;
    case 4:
      return state.recipients.every((r) => r.name && r.relationship);
    case 5:
      return state.recipients.every((r) => r.budgetCents > 0 && r.needByDate);
    case 6:
      return state.recipients.every((r) => r.interests.length > 0);
    case 7:
      return true; // Sliders have defaults
    case 8:
      return true;
    default:
      return false;
  }
};




