/**
 * Product Aggregate Data Queries
 * Used for faster recommendations based on historical data
 * This data exists FOREVER and accumulates over time
 */

import { doc, getDoc, getDocs, collection, query, where, orderBy, limit } from 'firebase/firestore';
import { db } from '@/lib/firebase/config';
import type { Occasion, Relationship, VibeTag } from '@/lib/types/onboarding';

export interface ProductAggregateData {
  asin: string;
  productTitle: string;
  
  // Recommendation counts
  recommendationCount: number; // How many times this product was recommended
  firstRecommendedAt: Date;
  lastRecommendedAt: Date;
  
  // View counts
  totalViewCount: number;
  firstSeenAt?: Date;
  lastViewedAt?: Date;
  
  // Click counts
  totalClickCount: number;
  clickCount_card: number;
  clickCount_amazon_link: number;
  clickCount_add_to_cart: number;
  lastClickedAt?: Date;
  
  // Feedback counts
  upvoteCount: number;
  downvoteCount: number;
  totalFeedbackCount: number;
  lastFeedbackAt?: Date;
  
  // Cart counts
  addToCartCount: number;
  removeFromCartCount: number;
  lastCartActionAt?: Date;
  
  // Popularity score (calculated)
  popularityScore?: number;
}

/**
 * Get aggregate data for a specific product by ASIN
 */
export async function getProductAggregateData(asin: string): Promise<ProductAggregateData | null> {
  const productRef = doc(db, 'analytics', 'products', 'aggregate', asin);
  const productSnap = await getDoc(productRef);
  
  if (!productSnap.exists()) {
    return null;
  }
  
  const data = productSnap.data();
  return {
    asin: data.asin,
    productTitle: data.productTitle,
    recommendationCount: data.recommendationCount || 0,
    firstRecommendedAt: data.firstRecommendedAt?.toDate() || new Date(),
    lastRecommendedAt: data.lastRecommendedAt?.toDate() || new Date(),
    totalViewCount: data.totalViewCount || 0,
    firstSeenAt: data.firstSeenAt?.toDate(),
    lastViewedAt: data.lastViewedAt?.toDate(),
    totalClickCount: data.totalClickCount || 0,
    clickCount_card: data.clickCount_card || 0,
    clickCount_amazon_link: data.clickCount_amazon_link || 0,
    clickCount_add_to_cart: data.clickCount_add_to_cart || 0,
    lastClickedAt: data.lastClickedAt?.toDate(),
    upvoteCount: data.upvoteCount || 0,
    downvoteCount: data.downvoteCount || 0,
    totalFeedbackCount: data.totalFeedbackCount || 0,
    lastFeedbackAt: data.lastFeedbackAt?.toDate(),
    addToCartCount: data.addToCartCount || 0,
    removeFromCartCount: data.removeFromCartCount || 0,
    lastCartActionAt: data.lastCartActionAt?.toDate(),
    popularityScore: calculatePopularityScore(data),
  };
}

/**
 * Calculate popularity score based on aggregate data
 * Higher score = more popular/better performing product
 */
function calculatePopularityScore(data: any): number {
  let score = 0;
  
  // Recommendation frequency (weight: 30%)
  // Products recommended more often are generally better
  score += Math.min((data.recommendationCount || 0) * 2, 30);
  
  // View-to-click conversion (weight: 20%)
  // Higher conversion = more relevant
  const viewCount = data.totalViewCount || 1;
  const clickCount = data.totalClickCount || 0;
  const conversionRate = clickCount / viewCount;
  score += Math.min(conversionRate * 100, 20);
  
  // Positive feedback ratio (weight: 25%)
  // More likes = better product
  const totalFeedback = data.totalFeedbackCount || 0;
  if (totalFeedback > 0) {
    const positiveRatio = (data.upvoteCount || 0) / totalFeedback;
    score += positiveRatio * 25;
  }
  
  // Cart add rate (weight: 15%)
  // More cart adds = higher intent
  const cartAddRate = (data.addToCartCount || 0) / Math.max(viewCount, 1);
  score += Math.min(cartAddRate * 150, 15);
  
  // Recency bonus (weight: 10%)
  // Recently recommended products get a boost
  if (data.lastRecommendedAt) {
    const daysSinceLastRec = (Date.now() - data.lastRecommendedAt.toMillis()) / (1000 * 60 * 60 * 24);
    if (daysSinceLastRec < 30) {
      score += (1 - daysSinceLastRec / 30) * 10;
    }
  }
  
  return Math.round(score);
}

/**
 * Get products that were recommended for similar factors
 * Used to find proven products for similar recipients
 */
export async function getProductsForFactors(
  occasion: Occasion,
  relationship: Relationship,
  ageRange?: string,
  interests: string[] = [],
  vibeTags: VibeTag[] = [],
  limitCount: number = 50
): Promise<Array<{ asin: string; count: number; aggregateData?: ProductAggregateData }>> {
  const factorComboRef = collection(db, 'analytics', 'productFactorCombinations');
  
  // Build query to find products recommended for similar factors
  let q = query(factorComboRef, where('occasion', '==', occasion));
  
  if (relationship) {
    q = query(q, where('relationship', '==', relationship));
  }
  
  if (ageRange) {
    q = query(q, where('ageRange', '==', ageRange));
  }
  
  // Get all matching factor combinations
  const snapshot = await getDocs(q);
  
  // Count occurrences per product
  const productCounts = new Map<string, number>();
  
  snapshot.docs.forEach((doc) => {
    const data = doc.data();
    const asin = data.asin;
    
    // Check if interests/vibeTags match (at least partially)
    const docInterests = data.interests || [];
    const docVibeTags = data.vibeTags || [];
    
    const interestMatch = interests.length === 0 || 
      interests.some(interest => docInterests.some((di: string) => 
        di.toLowerCase().includes(interest.toLowerCase()) || 
        interest.toLowerCase().includes(di.toLowerCase())
      ));
    
    const vibeMatch = vibeTags.length === 0 || 
      vibeTags.some(vibe => docVibeTags.includes(vibe));
    
    if (interestMatch || vibeMatch) {
      productCounts.set(asin, (productCounts.get(asin) || 0) + 1);
    }
  });
  
  // Sort by count and limit
  const sorted = Array.from(productCounts.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, limitCount)
    .map(([asin, count]) => ({ asin, count }));
  
  // Fetch aggregate data for top products
  const results = await Promise.all(
    sorted.map(async ({ asin, count }) => {
      const aggregateData = await getProductAggregateData(asin);
      return { asin, count, aggregateData: aggregateData || undefined };
    })
  );
  
  return results;
}

/**
 * Get most popular products overall
 * Sorted by popularity score
 */
export async function getMostPopularProducts(
  limitCount: number = 100
): Promise<ProductAggregateData[]> {
  // Note: Firestore doesn't support complex queries on calculated fields
  // So we fetch products with high recommendation counts and calculate scores
  const productsRef = collection(db, 'analytics', 'products', 'aggregate');
  const q = query(productsRef, orderBy('recommendationCount', 'desc'), limit(limitCount * 2));
  
  const snapshot = await getDocs(q);
  const products: ProductAggregateData[] = [];
  
  snapshot.docs.forEach((doc) => {
    const data = doc.data();
    products.push({
      asin: data.asin,
      productTitle: data.productTitle,
      recommendationCount: data.recommendationCount || 0,
      firstRecommendedAt: data.firstRecommendedAt?.toDate() || new Date(),
      lastRecommendedAt: data.lastRecommendedAt?.toDate() || new Date(),
      totalViewCount: data.totalViewCount || 0,
      firstSeenAt: data.firstSeenAt?.toDate(),
      lastViewedAt: data.lastViewedAt?.toDate(),
      totalClickCount: data.totalClickCount || 0,
      clickCount_card: data.clickCount_card || 0,
      clickCount_amazon_link: data.clickCount_amazon_link || 0,
      clickCount_add_to_cart: data.clickCount_add_to_cart || 0,
      lastClickedAt: data.lastClickedAt?.toDate(),
      upvoteCount: data.upvoteCount || 0,
      downvoteCount: data.downvoteCount || 0,
      totalFeedbackCount: data.totalFeedbackCount || 0,
      lastFeedbackAt: data.lastFeedbackAt?.toDate(),
      addToCartCount: data.addToCartCount || 0,
      removeFromCartCount: data.removeFromCartCount || 0,
      lastCartActionAt: data.lastCartActionAt?.toDate(),
      popularityScore: calculatePopularityScore(data),
    });
  });
  
  // Sort by popularity score and limit
  products.sort((a, b) => (b.popularityScore || 0) - (a.popularityScore || 0));
  return products.slice(0, limitCount);
}

/**
 * Get products that perform well in a specific lane
 */
export async function getBestProductsForLane(
  lane: 'safe' | 'personalized' | 'unique',
  limitCount: number = 50
): Promise<ProductAggregateData[]> {
  const factorComboRef = collection(db, 'analytics', 'productFactorCombinations');
  const q = query(factorComboRef, where('lane', '==', lane), limit(limitCount * 3));
  
  const snapshot = await getDocs(q);
  const productCounts = new Map<string, number>();
  
  snapshot.docs.forEach((doc) => {
    const asin = doc.data().asin;
    productCounts.set(asin, (productCounts.get(asin) || 0) + 1);
  });
  
  // Get aggregate data for products in this lane
  const results = await Promise.all(
    Array.from(productCounts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, limitCount)
      .map(async ([asin]) => getProductAggregateData(asin))
  );
  
  return results.filter((p): p is ProductAggregateData => p !== null)
    .sort((a, b) => (b.popularityScore || 0) - (a.popularityScore || 0));
}

/**
 * Batch get aggregate data for multiple products
 */
export async function getBatchProductAggregateData(asins: string[]): Promise<Map<string, ProductAggregateData>> {
  const results = await Promise.all(
    asins.map(async (asin) => {
      const data = await getProductAggregateData(asin);
      return { asin, data };
    })
  );
  
  const map = new Map<string, ProductAggregateData>();
  results.forEach(({ asin, data }) => {
    if (data) {
      map.set(asin, data);
    }
  });
  
  return map;
}
