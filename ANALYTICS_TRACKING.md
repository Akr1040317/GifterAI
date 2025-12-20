# Analytics Tracking System

## Overview

This document describes the comprehensive analytics tracking system that tracks all recommendation factors and user interactions. **All data is stored in Firebase and exists FOREVER** - it accumulates over time and never expires.

## What Gets Tracked

### 1. Product Recommendations (WHEN & WHY)

For every product that gets recommended, we track:

- **WHEN it comes up**: Every recommendation event is logged with timestamp
- **WHY it comes up**: All factors that led to the recommendation:
  - Occasion (Christmas, Birthday, etc.)
  - Relationship (parent, friend, boss, etc.)
  - Age range
  - Interests
  - Vibe tags
  - Budget
  - Slider preferences (practical/sentimental, safe/unique, budget/premium)
  - Product source (bestseller, search result, cached)
  - Lane assignment (safe, personalized, unique)
  - ChatGPT score
  - Hybrid final score

**Storage**: 
- `analytics/products/appearances/{docId}` - Individual appearance records
- `analytics/products/aggregate/{asin}` - Aggregate counts per product
- `analytics/productFactorCombinations/{docId}` - Factor combinations that led to each product

### 2. Product Aggregate Data (HOW MANY TIMES)

For each product (by ASIN), we track cumulative metrics:

- **recommendationCount**: How many times this product was recommended
- **totalViewCount**: How many times users viewed this product
- **totalClickCount**: Total clicks (card, Amazon link, add to cart)
- **clickCount_card**: Clicks on product card
- **clickCount_amazon_link**: Clicks to Amazon page
- **clickCount_add_to_cart**: Add to cart clicks
- **upvoteCount**: Thumbs up votes
- **downvoteCount**: Thumbs down votes
- **addToCartCount**: How many times added to cart
- **removeFromCartCount**: How many times removed from cart
- **popularityScore**: Calculated score based on all metrics

**Storage**: `analytics/products/aggregate/{asin}` - Single document per product, updated incrementally

### 3. User Interactions

Tracks every user interaction with products:

- **Product Views**: When a product scrolls into view (Intersection Observer)
- **Product Clicks**: Card clicks, Amazon link clicks, add to cart clicks
- **Product Feedback**: Thumbs up/down votes
- **Cart Actions**: Add, remove, quantity changes

**Storage**: 
- User-specific: `users/{userId}/productViews`, `productClicks`, `productFeedback`, `cartActions`
- Global: `analytics/products/aggregate/{asin}` (aggregate counts)

### 4. Recommendation Performance

Tracks which recommendation factors lead to successful outcomes:

- Products shown vs. products clicked (conversion rate)
- Products viewed vs. products added to cart (cart add rate)
- Feedback sentiment (positive vs. negative)
- Top performing products for each factor combination

**Storage**: 
- `analytics/recommendations/shown/{docId}` - Each recommendation session
- `analytics/factorAnalysis/{docId}` - Performance analysis
- `analytics/successfulFactorCombinations/{docId}` - Winning factor combos

## Data Structure

### Product Aggregate Document
```typescript
{
  asin: string;
  productTitle: string;
  
  // Recommendation tracking
  recommendationCount: number;  // HOW MANY TIMES recommended
  firstRecommendedAt: Timestamp;
  lastRecommendedAt: Timestamp;
  
  // View tracking
  totalViewCount: number;
  firstSeenAt: Timestamp;
  lastViewedAt: Timestamp;
  
  // Click tracking
  totalClickCount: number;
  clickCount_card: number;
  clickCount_amazon_link: number;
  clickCount_add_to_cart: number;
  lastClickedAt: Timestamp;
  
  // Feedback tracking
  upvoteCount: number;          // HOW LIKED (positive feedback)
  downvoteCount: number;
  totalFeedbackCount: number;
  lastFeedbackAt: Timestamp;
  
  // Cart tracking
  addToCartCount: number;       // HOW MANY TIMES added to cart
  removeFromCartCount: number;
  lastCartActionAt: Timestamp;
  
  // Calculated
  popularityScore: number;      // Overall performance score
}
```

### Product Appearance Document (WHY it came up)
```typescript
{
  asin: string;
  productTitle: string;
  recommendationId: string;
  userId: string;
  recipientId: string;
  
  // WHY factors
  recommendedFor: {
    occasion: Occasion;
    relationship: Relationship;
    ageRange: string;
    interests: string[];
    vibeTags: VibeTag[];
    budgetCents: number;
    sliders: PreferenceSliders;
  },
  
  // Product details at recommendation time
  productDetails: {
    price: number;
    rating: number;
    reviewCount: number;
    lane: 'safe' | 'personalized' | 'unique';
    finalScore: number;
    isBestseller: boolean;
    source: 'bestseller' | 'search' | 'cached';
  },
  
  timestamp: Timestamp;
}
```

## How Data Persists

**All data is stored in Firebase Firestore and exists FOREVER:**

- No automatic deletion or expiration
- Data accumulates over time
- Historical trends can be analyzed
- Patterns emerge as more data is collected
- Enables ML model training on historical data

## Usage for Faster Recommendations

The `productAggregates.ts` module provides functions to query this data:

### Get Products for Similar Factors
```typescript
const products = await getProductsForFactors(
  'christmas',
  'mom',
  '25_34',
  ['photography', 'yoga'],
  ['creative', 'cozy'],
  50
);
// Returns products that were successfully recommended for similar recipients
```

### Get Most Popular Products
```typescript
const popular = await getMostPopularProducts(100);
// Returns top 100 products by popularity score
```

### Get Best Products for Lane
```typescript
const safeProducts = await getBestProductsForLane('safe', 50);
// Returns top performing products in the "safe" lane
```

### Get Aggregate Data for Product
```typescript
const data = await getProductAggregateData('B0XXX');
// Returns all aggregate metrics for a specific product
```

## Benefits

1. **Faster Recommendations**: Use historical data to quickly identify proven products for similar recipients
2. **Less AI Dependency**: Rely on data-driven insights as data accumulates
3. **Better Personalization**: Learn which factor combinations work best
4. **Performance Insights**: Identify top-performing products and factor combinations
5. **A/B Testing**: Compare different recommendation strategies
6. **Continuous Improvement**: System gets smarter as more data is collected

## Future ML Integration

This data structure enables:
- Training recommendation models on historical patterns
- Predicting which products will perform well for new recipients
- Identifying successful factor combinations
- Optimizing recommendation algorithms based on outcomes
