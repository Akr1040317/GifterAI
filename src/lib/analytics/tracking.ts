/**
 * Comprehensive Analytics Tracking System
 * Tracks all user interactions, recommendation factors, and product engagement
 * for data-driven recommendation improvements
 */

import { collection, doc, setDoc, serverTimestamp, updateDoc, increment } from 'firebase/firestore';
import { db } from '@/lib/firebase/config';
import type { Recipient, Occasion } from '@/lib/types/onboarding';
import type { NormalizedProduct } from '@/lib/types/product';

// ============================================
// RECOMMENDATION GENERATION TRACKING
// ============================================

export interface RecommendationFactors {
  // User inputs
  recipient: {
    id: string;
    name: string;
    relationship: string;
    ageRange?: string;
    interests: string[];
    vibeTags: string[];
    budgetCents: number;
    needByDate?: string;
    sliders: {
      practicalSentimental: number;
      safeUnique: number;
      budgetPremium: number;
    };
  };
  occasion: Occasion;
  isPrimeMember?: boolean;
  
  // Search factors
  searchQueries: Array<{
    query: string;
    category?: string;
    reasoning: string;
  }>;
  
  // Product sources
  sources: {
    bestsellers: number;
    searchResults: number;
    cached: number;
  };
  
  // Scoring factors
  scoring: {
    chatGptScores: Record<string, number>; // productId -> score
    hybridScores: Record<string, number>; // productId -> finalScore
    laneAssignments: Record<string, 'safe' | 'personalized' | 'unique'>; // productId -> lane
  };
}

export interface RecommendationShown {
  recommendationId: string;
  recipientId: string;
  factors: RecommendationFactors;
  products: Array<{
    id: string;
    asin: string;
    title: string;
    price: number;
    rating?: number;
    reviewCount?: number;
    lane: 'safe' | 'personalized' | 'unique';
    whyThisFits: string;
    finalScore?: number;
    isBestseller: boolean;
    source: 'bestseller' | 'search' | 'cached';
  }>;
  generatedAt: Date;
}

/**
 * Track when recommendations are generated and shown to user
 * Also tracks WHY each product was recommended and updates aggregate product data
 */
export async function trackRecommendationShown(
  userId: string,
  recommendation: RecommendationShown
): Promise<string> {
  const recRef = collection(db, 'users', userId, 'recommendations');
  const recDoc = doc(recRef);
  
  await setDoc(recDoc, {
    ...recommendation,
    generatedAt: serverTimestamp(),
    viewedAt: serverTimestamp(),
  });
  
  // Also track in global analytics collection (PERSISTENT - exists forever)
  const analyticsRef = collection(db, 'analytics', 'recommendations', 'shown');
  const analyticsDoc = doc(analyticsRef);
  
  await setDoc(analyticsDoc, {
    userId,
    recommendationId: recDoc.id,
    recipientId: recommendation.recipientId,
    occasion: recommendation.factors.occasion,
    relationship: recommendation.factors.recipient.relationship,
    ageRange: recommendation.factors.recipient.ageRange,
    interests: recommendation.factors.recipient.interests,
    vibeTags: recommendation.factors.recipient.vibeTags,
    budgetCents: recommendation.factors.recipient.budgetCents,
    productCount: recommendation.products.length,
    laneDistribution: {
      safe: recommendation.products.filter(p => p.lane === 'safe').length,
      personalized: recommendation.products.filter(p => p.lane === 'personalized').length,
      unique: recommendation.products.filter(p => p.lane === 'unique').length,
    },
    timestamp: serverTimestamp(),
  });
  
  // Track WHY each product was recommended and update aggregate counts (PERSISTENT - exists forever)
  const productAppearanceBatch: Promise<void>[] = [];
  
  for (const product of recommendation.products) {
    const productAppearanceRef = collection(db, 'analytics', 'products', 'appearances');
    const productAppearanceDoc = doc(productAppearanceRef);
    
    // Track individual appearance (WHY this product came up)
    productAppearanceBatch.push(
      setDoc(productAppearanceDoc, {
        asin: product.asin,
        productTitle: product.title,
        recommendationId: recDoc.id,
        userId,
        recipientId: recommendation.recipientId,
        
        // WHY factors - what led to this product being recommended
        recommendedFor: {
          occasion: recommendation.factors.occasion,
          relationship: recommendation.factors.recipient.relationship,
          ageRange: recommendation.factors.recipient.ageRange,
          interests: recommendation.factors.recipient.interests,
          vibeTags: recommendation.factors.recipient.vibeTags,
          budgetCents: recommendation.factors.recipient.budgetCents,
          sliders: recommendation.factors.recipient.sliders,
        },
        
        // Product details at time of recommendation
        productDetails: {
          price: product.price,
          rating: product.rating,
          reviewCount: product.reviewCount,
          lane: product.lane,
          finalScore: product.finalScore,
          isBestseller: product.isBestseller,
          source: product.source,
        },
        
        timestamp: serverTimestamp(),
      })
    );
    
    // Update aggregate product data (HOW MANY TIMES it comes up)
    const productAggregateRef = doc(db, 'analytics', 'products', 'aggregate', product.asin);
    productAppearanceBatch.push(
      setDoc(productAggregateRef, {
        asin: product.asin,
        productTitle: product.title,
        firstRecommendedAt: serverTimestamp(), // Will only set on first creation
        lastRecommendedAt: serverTimestamp(),
      }, { merge: true })
    );
    
    productAppearanceBatch.push(
      updateDoc(productAggregateRef, {
        recommendationCount: increment(1),
        lastRecommendedAt: serverTimestamp(),
      })
    );
    
    // Track by WHY factors - which combinations lead to this product
    const factorCombinationRef = collection(db, 'analytics', 'productFactorCombinations');
    const factorComboDoc = doc(factorCombinationRef);
    
    productAppearanceBatch.push(
      setDoc(factorComboDoc, {
        asin: product.asin,
        occasion: recommendation.factors.occasion,
        relationship: recommendation.factors.recipient.relationship,
        ageRange: recommendation.factors.recipient.ageRange,
        interests: recommendation.factors.recipient.interests,
        vibeTags: recommendation.factors.recipient.vibeTags,
        lane: product.lane,
        timestamp: serverTimestamp(),
      })
    );
  }
  
  // Execute all tracking operations in parallel
  await Promise.all(productAppearanceBatch);
  
  return recDoc.id;
}

// ============================================
// PRODUCT INTERACTION TRACKING
// ============================================

export interface ProductView {
  recommendationId: string;
  recipientId: string;
  productId: string;
  asin: string;
  productTitle: string;
  lane: 'safe' | 'personalized' | 'unique';
  position: number; // Position in lane (0-indexed)
  viewedAt: Date;
}

/**
 * Track when a product is viewed (scrolled into view)
 */
export async function trackProductView(
  userId: string,
  view: ProductView
): Promise<void> {
  // User-specific tracking
  const viewRef = collection(db, 'users', userId, 'productViews');
  const viewDoc = doc(viewRef);
  
  await setDoc(viewDoc, {
    ...view,
    viewedAt: serverTimestamp(),
  });
  
  // Global analytics - aggregate product views (PERSISTENT - exists forever)
  const productAnalyticsRef = doc(db, 'analytics', 'products', 'aggregate', view.asin);
  await setDoc(productAnalyticsRef, {
    asin: view.asin,
    productTitle: view.productTitle,
    lastViewedAt: serverTimestamp(),
    firstSeenAt: serverTimestamp(), // Will only set on first creation
  }, { merge: true });
  
  await updateDoc(productAnalyticsRef, {
    totalViewCount: increment(1),
    lastViewedAt: serverTimestamp(),
  });
  
  // Track by recommendation factors (PERSISTENT - exists forever)
  const factorRef = collection(db, 'analytics', 'productViewsByFactor');
  const factorDoc = doc(factorRef);
  
  await setDoc(factorDoc, {
    userId,
    recommendationId: view.recommendationId,
    asin: view.asin,
    lane: view.lane,
    position: view.position,
    timestamp: serverTimestamp(),
  });
}

export interface ProductClick {
  recommendationId: string;
  recipientId: string;
  productId: string;
  asin: string;
  productTitle: string;
  lane: 'safe' | 'personalized' | 'unique';
  position: number;
  clickType: 'card' | 'amazon_link' | 'add_to_cart';
  clickedAt: Date;
}

/**
 * Track product clicks (card clicks, Amazon link clicks, add to cart)
 */
export async function trackProductClick(
  userId: string,
  click: ProductClick
): Promise<void> {
  // User-specific tracking
  const clickRef = collection(db, 'users', userId, 'productClicks');
  const clickDoc = doc(clickRef);
  
  await setDoc(clickDoc, {
    ...click,
    clickedAt: serverTimestamp(),
  });
  
  // Global analytics - aggregate product clicks (PERSISTENT - exists forever)
  const productAnalyticsRef = doc(db, 'analytics', 'products', 'aggregate', click.asin);
  await setDoc(productAnalyticsRef, {
    asin: click.asin,
    productTitle: click.productTitle,
    lastClickedAt: serverTimestamp(),
    firstSeenAt: serverTimestamp(), // Will only set on first creation
  }, { merge: true });
  
  await updateDoc(productAnalyticsRef, {
    [`clickCount_${click.clickType}`]: increment(1),
    totalClickCount: increment(1),
    lastClickedAt: serverTimestamp(),
  });
  
  // Track click by type (PERSISTENT - exists forever)
  const clickTypeRef = collection(db, 'analytics', 'clicksByType', click.clickType);
  const clickTypeDoc = doc(clickTypeRef);
  
  await setDoc(clickTypeDoc, {
    userId,
    recommendationId: click.recommendationId,
    asin: click.asin,
    lane: click.lane,
    position: click.position,
    timestamp: serverTimestamp(),
  });
}

// ============================================
// FEEDBACK TRACKING
// ============================================

export interface ProductFeedback {
  recommendationId: string;
  recipientId: string;
  productId: string;
  asin: string;
  productTitle: string;
  lane: 'safe' | 'personalized' | 'unique';
  feedback: 'up' | 'down';
  feedbackAt: Date;
}

/**
 * Track product feedback (thumbs up/down)
 */
export async function trackProductFeedback(
  userId: string,
  feedback: ProductFeedback
): Promise<void> {
  // User-specific tracking
  const feedbackRef = collection(db, 'users', userId, 'productFeedback');
  const feedbackDoc = doc(feedbackRef);
  
  await setDoc(feedbackDoc, {
    ...feedback,
    feedbackAt: serverTimestamp(),
  });
  
  // Global analytics - aggregate feedback (PERSISTENT - exists forever)
  const productAnalyticsRef = doc(db, 'analytics', 'products', 'aggregate', feedback.asin);
  await setDoc(productAnalyticsRef, {
    asin: feedback.asin,
    productTitle: feedback.productTitle,
    lastFeedbackAt: serverTimestamp(),
    firstSeenAt: serverTimestamp(), // Will only set on first creation
  }, { merge: true });
  
  await updateDoc(productAnalyticsRef, {
    [`${feedback.feedback}voteCount`]: increment(1),
    totalFeedbackCount: increment(1),
    lastFeedbackAt: serverTimestamp(),
  });
  
  // Track feedback by lane and recommendation factors (PERSISTENT - exists forever)
  const factorFeedbackRef = collection(db, 'analytics', 'feedbackByFactor');
  const factorFeedbackDoc = doc(factorFeedbackRef);
  
  await setDoc(factorFeedbackDoc, {
    userId,
    recommendationId: feedback.recommendationId,
    asin: feedback.asin,
    lane: feedback.lane,
    feedback: feedback.feedback,
    timestamp: serverTimestamp(),
  });
}

// ============================================
// CART TRACKING
// ============================================

export interface CartAction {
  recommendationId: string;
  recipientId: string;
  productId: string;
  asin: string;
  productTitle: string;
  lane: 'safe' | 'personalized' | 'unique';
  action: 'add' | 'remove' | 'quantity_change';
  quantity?: number;
  actionAt: Date;
}

/**
 * Track cart actions (add, remove, quantity changes)
 */
export async function trackCartAction(
  userId: string,
  action: CartAction
): Promise<void> {
  // User-specific tracking
  const actionRef = collection(db, 'users', userId, 'cartActions');
  const actionDoc = doc(actionRef);
  
  await setDoc(actionDoc, {
    ...action,
    actionAt: serverTimestamp(),
  });
  
  // Global analytics - aggregate cart actions (PERSISTENT - exists forever)
  const productAnalyticsRef = doc(db, 'analytics', 'products', 'aggregate', action.asin);
  await setDoc(productAnalyticsRef, {
    asin: action.asin,
    productTitle: action.productTitle,
    lastCartActionAt: serverTimestamp(),
    firstSeenAt: serverTimestamp(), // Will only set on first creation
  }, { merge: true });
  
  if (action.action === 'add') {
    await updateDoc(productAnalyticsRef, {
      addToCartCount: increment(1),
      lastCartActionAt: serverTimestamp(),
    });
  } else if (action.action === 'remove') {
    await updateDoc(productAnalyticsRef, {
      removeFromCartCount: increment(1),
      lastCartActionAt: serverTimestamp(),
    });
  }
  
  // Track conversion funnel (PERSISTENT - exists forever)
  const funnelRef = collection(db, 'analytics', 'conversionFunnel');
  const funnelDoc = doc(funnelRef);
  
  await setDoc(funnelDoc, {
    userId,
    recommendationId: action.recommendationId,
    asin: action.asin,
    lane: action.lane,
    action: action.action,
    timestamp: serverTimestamp(),
  });
}

// ============================================
// PRODUCT AGGREGATE DATA INTERFACE
// ============================================

// Re-export ProductAggregateData from productAggregates.ts
export type { ProductAggregateData } from './productAggregates';

// ============================================
// RECOMMENDATION FACTOR ANALYSIS
// ============================================

/**
 * Track which factors led to successful recommendations
 * This helps identify patterns for better recommendations
 */
export interface FactorAnalysis {
  recommendationId: string;
  recipientId: string;
  factors: RecommendationFactors;
  outcomes: {
    productsShown: number;
    productsViewed: number;
    productsClicked: number;
    productsAddedToCart: number;
    productsWithPositiveFeedback: number;
    productsWithNegativeFeedback: number;
    conversionRate: number; // clicks / views
    cartAddRate: number; // cart adds / views
  };
  topPerformingProducts: Array<{
    asin: string;
    views: number;
    clicks: number;
    cartAdds: number;
    positiveFeedback: number;
    negativeFeedback: number;
  }>;
  analyzedAt: Date;
}

/**
 * Analyze recommendation performance and track factors
 * Call this periodically or when user completes interaction
 */
export async function trackFactorAnalysis(
  userId: string,
  analysis: FactorAnalysis
): Promise<void> {
  const analysisRef = collection(db, 'analytics', 'factorAnalysis');
  const analysisDoc = doc(analysisRef);
  
  await setDoc(analysisDoc, {
    userId,
    ...analysis,
    analyzedAt: serverTimestamp(),
  });
  
  // Track successful factor combinations
  const factorComboRef = collection(db, 'analytics', 'successfulFactorCombinations');
  const factorComboDoc = doc(factorComboRef);
  
  await setDoc(factorComboDoc, {
    userId,
    recommendationId: analysis.recommendationId,
    occasion: analysis.factors.occasion,
    relationship: analysis.factors.recipient.relationship,
    ageRange: analysis.factors.recipient.ageRange,
    interests: analysis.factors.recipient.interests,
    vibeTags: analysis.factors.recipient.vibeTags,
    conversionRate: analysis.outcomes.conversionRate,
    cartAddRate: analysis.outcomes.cartAddRate,
    timestamp: serverTimestamp(),
  });
}
