import { NormalizedProduct, ProductFilters, Retailer } from '@/lib/types/product';

/**
 * Interface for retailer adapters
 * Each retailer (Amazon, Walmart, Best Buy, etc.) should implement this interface
 */
export interface RetailerAdapter {
  /** The retailer this adapter handles */
  retailer: Retailer;
  
  /** 
   * Search for products matching query and filters
   */
  searchProducts(
    query: string, 
    filters?: ProductFilters
  ): Promise<NormalizedProduct[]>;
  
  /**
   * Get a single product by ID
   */
  getProduct(productId: string): Promise<NormalizedProduct | null>;
  
  /**
   * Check if the adapter is configured (has API keys, etc.)
   */
  isConfigured(): boolean;
}

/**
 * Product scoring weights for ranking
 */
export interface ScoringWeights {
  interestMatch: number;    // How well product matches recipient interests
  qualityScore: number;     // Rating * review count factor
  priceValue: number;       // Within budget, good value
  deliveryScore: number;    // Can deliver on time
  noveltyScore: number;     // For unique lane
}

/**
 * Query builder result
 */
export interface SearchQuery {
  query: string;
  category?: string;
  keywords: string[];
}

/**
 * Build search queries based on recipient profile
 */
export function buildSearchQueries(
  recipientInterests: string[],
  recipientVibeTags: string[],
  relationship: string,
  occasion: string
): SearchQuery[] {
  const queries: SearchQuery[] = [];
  
  // Primary queries based on interests
  recipientInterests.forEach((interest) => {
    queries.push({
      query: `${interest} gift`,
      keywords: [interest, 'gift'],
    });
  });
  
  // Secondary queries based on vibe tags
  const vibeKeywords: Record<string, string[]> = {
    minimalist: ['simple', 'minimal', 'clean design'],
    maximalist: ['bold', 'colorful', 'decorative'],
    outdoorsy: ['outdoor', 'camping', 'hiking', 'adventure'],
    homebody: ['home', 'cozy', 'comfort'],
    tech_savvy: ['tech', 'gadget', 'smart', 'electronic'],
    traditional: ['classic', 'timeless', 'elegant'],
    trendy: ['trending', 'popular', 'viral'],
    creative: ['creative', 'art', 'craft', 'diy'],
    practical: ['useful', 'functional', 'everyday'],
    luxurious: ['luxury', 'premium', 'high-end'],
    eco_conscious: ['eco-friendly', 'sustainable', 'green'],
    adventurous: ['adventure', 'travel', 'exploration'],
    cozy: ['cozy', 'warm', 'comfort', 'soft'],
    sporty: ['sports', 'fitness', 'athletic'],
    bookworm: ['book', 'reading', 'literary'],
    foodie: ['food', 'cooking', 'gourmet', 'kitchen'],
    gamer: ['gaming', 'video game', 'gamer'],
  };
  
  recipientVibeTags.forEach((vibe) => {
    const keywords = vibeKeywords[vibe];
    if (keywords) {
      queries.push({
        query: `${keywords[0]} gift`,
        keywords,
      });
    }
  });
  
  // Relationship-based queries
  const relationshipGifts: Record<string, string[]> = {
    parent: ['gifts for mom', 'gifts for dad', 'parent gift'],
    spouse: ['romantic gift', 'couples gift', 'anniversary gift'],
    partner: ['romantic gift', 'couples gift'],
    child: ['kids gift', 'toys', 'games'],
    friend: ['best friend gift', 'friendship gift'],
    coworker: ['office gift', 'professional gift', 'desk accessories'],
    boss: ['executive gift', 'professional gift'],
    grandparent: ['grandparent gift', 'senior gift'],
  };
  
  if (relationshipGifts[relationship]) {
    relationshipGifts[relationship].forEach((term) => {
      queries.push({
        query: term,
        keywords: term.split(' '),
      });
    });
  }
  
  // Occasion-based queries
  const occasionGifts: Record<string, string[]> = {
    christmas: ['christmas gift', 'holiday gift', 'stocking stuffer'],
    birthday: ['birthday gift', 'birthday present'],
    anniversary: ['anniversary gift', 'romantic gift'],
    wedding: ['wedding gift', 'bridal gift', 'newlywed gift'],
    graduation: ['graduation gift', 'grad gift'],
    baby_shower: ['baby gift', 'baby shower gift', 'nursery'],
    housewarming: ['housewarming gift', 'home gift', 'new home'],
    valentines: ['valentines gift', 'romantic gift', 'love gift'],
    mothers_day: ['mothers day gift', 'gift for mom'],
    fathers_day: ['fathers day gift', 'gift for dad'],
    thank_you: ['thank you gift', 'appreciation gift'],
    just_because: ['thoughtful gift', 'surprise gift'],
  };
  
  if (occasionGifts[occasion]) {
    occasionGifts[occasion].forEach((term) => {
      queries.push({
        query: term,
        keywords: term.split(' '),
      });
    });
  }
  
  // Remove duplicates and limit queries
  const seen = new Set<string>();
  return queries.filter((q) => {
    if (seen.has(q.query)) return false;
    seen.add(q.query);
    return true;
  }).slice(0, 10); // Limit to 10 queries per recipient
}

/**
 * Score a product for ranking
 */
export function scoreProduct(
  product: NormalizedProduct,
  interests: string[],
  budgetCents: number,
  needByDate: string | undefined,
  sliders: { practicalSentimental: number; safeUnique: number; budgetPremium: number }
): number {
  let score = 0;
  
  // Interest match (0-30 points)
  const matchedInterests = interests.filter((interest) =>
    product.title.toLowerCase().includes(interest.toLowerCase()) ||
    product.tags?.some((tag) => tag.toLowerCase().includes(interest.toLowerCase()))
  );
  score += Math.min(30, matchedInterests.length * 10);
  
  // Quality score (0-25 points)
  if (product.rating) {
    const ratingScore = (product.rating / 5) * 15;
    const reviewBonus = product.reviewCount 
      ? Math.min(10, Math.log10(product.reviewCount + 1) * 3)
      : 0;
    score += ratingScore + reviewBonus;
  }
  
  // Price/value score (0-20 points)
  const priceRatio = product.price.amountCents / budgetCents;
  if (priceRatio <= 1) {
    // Within budget - higher score for using more of the budget (better value perception)
    const premiumPreference = sliders.budgetPremium / 100;
    if (premiumPreference > 0.5) {
      // Prefer items closer to budget
      score += 20 * Math.min(1, priceRatio * 1.2);
    } else {
      // Prefer better deals
      score += 20 * (1 - priceRatio * 0.5);
    }
  } else if (priceRatio <= 1.2) {
    // Slightly over budget - small penalty
    score += 10;
  }
  // Over budget by more than 20% gets 0 points
  
  // Delivery score (0-15 points)
  if (product.delivery?.estimatedDeliveryDate && needByDate) {
    const deliveryDate = new Date(product.delivery.estimatedDeliveryDate);
    const needBy = new Date(needByDate);
    
    if (deliveryDate <= needBy) {
      score += 15;
      // Bonus for confident delivery
      if (product.delivery.confidence === 'high') score += 5;
    } else {
      // Penalty for late delivery
      const daysLate = Math.ceil((deliveryDate.getTime() - needBy.getTime()) / (1000 * 60 * 60 * 24));
      score -= Math.min(15, daysLate * 3);
    }
  } else if (product.availability === 'in_stock') {
    // In stock but unknown delivery - partial credit
    score += 8;
  }
  
  // Availability bonus (0-10 points)
  if (product.availability === 'in_stock') {
    score += 10;
  } else if (product.availability === 'limited') {
    score += 5;
  }
  
  return Math.max(0, score);
}

/**
 * Assign products to lanes based on scores and preferences
 */
export function assignToLanes(
  products: Array<{ product: NormalizedProduct; score: number }>,
  sliders: { safeUnique: number }
): { safe: string[]; personalized: string[]; unique: string[] } {
  // Sort by score descending
  const sorted = [...products].sort((a, b) => b.score - a.score);
  
  const safe: string[] = [];
  const personalized: string[] = [];
  const unique: string[] = [];
  
  sorted.forEach((item, index) => {
    const product = item.product;
    
    // High-rated, well-reviewed products go to "Safe"
    const isSafe = (product.rating && product.rating >= 4.0) && 
                   (product.reviewCount && product.reviewCount >= 100);
    
    // Products with strong interest match go to "Personalized"
    const hasStrongMatch = product.whyThisFits && 
                          product.whyThisFits.length > 50;
    
    // Lower-rated but interesting products go to "Unique"
    const isUnique = !isSafe && (
      (product.rating && product.rating >= 3.5) || 
      product.reviewCount === undefined ||
      (product.reviewCount && product.reviewCount < 50)
    );
    
    // Distribute based on score rank and characteristics
    if (index < 4 && isSafe) {
      safe.push(product.id);
    } else if (hasStrongMatch && personalized.length < 6) {
      personalized.push(product.id);
    } else if (isUnique && unique.length < 6) {
      unique.push(product.id);
    } else if (safe.length < 6) {
      safe.push(product.id);
    } else if (personalized.length < 6) {
      personalized.push(product.id);
    } else if (unique.length < 6) {
      unique.push(product.id);
    }
  });
  
  return { safe, personalized, unique };
}




