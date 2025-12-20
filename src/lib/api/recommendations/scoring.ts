/**
 * Hybrid Product Scoring Algorithm
 * Combines personalization, popularity, quality, and price fit
 */

import { NormalizedProduct } from '@/lib/types/product';
import { Recipient } from '@/lib/types/onboarding';
import { ProductPopularity } from '@/lib/firebase/products';

export interface ScoredProduct {
  product: NormalizedProduct;
  finalScore: number;
  personalizationScore: number;
  popularityScore: number;
  qualityScore: number;
  priceFitScore: number;
  isBestseller: boolean;
}

/**
 * Calculate quality score based on rating
 */
function calculateQualityScore(product: NormalizedProduct): number {
  if (!product.rating) return 50; // Default if no rating
  
  // Normalize rating to 0-100 scale
  // 4.0 = 60, 4.5 = 80, 5.0 = 100
  if (product.rating >= 4.5) return 80 + ((product.rating - 4.5) / 0.5) * 20;
  if (product.rating >= 4.0) return 60 + ((product.rating - 4.0) / 0.5) * 20;
  return product.rating * 15; // Below 4.0: scale 0-60
}

/**
 * Calculate popularity score based on review count and cached popularity
 */
function calculatePopularityScore(
  product: NormalizedProduct,
  cachedPopularity?: ProductPopularity
): number {
  let score = 0;

  // Review count component (0-30 points)
  const reviewCount = product.reviewCount || 0;
  if (reviewCount >= 10000) {
    score += 30; // 10k+ reviews = max points
  } else if (reviewCount >= 5000) {
    score += 20;
  } else if (reviewCount >= 1000) {
    score += 10;
  } else if (reviewCount >= 100) {
    score += 5;
  }

  // Cached popularity component (0-20 points)
  if (cachedPopularity) {
    const cachedScore = Math.min(cachedPopularity.popularityScore || 0, 20);
    score += cachedScore;
  }

  // Selection count boost (0-10 points)
  if (cachedPopularity?.selectionCount) {
    const selectionBoost = Math.min(cachedPopularity.selectionCount * 2, 10);
    score += selectionBoost;
  }

  return Math.min(score, 60); // Cap at 60 points
}

/**
 * Calculate price fit score
 */
function calculatePriceFitScore(
  product: NormalizedProduct,
  budgetCents: number
): number {
  const priceRatio = product.price.amountCents / budgetCents;

  // Perfect fit: 60-100% of budget
  if (priceRatio >= 0.6 && priceRatio <= 1.0) {
    return 100;
  }
  
  // Good fit: 40-60% or 100-120% of budget
  if ((priceRatio >= 0.4 && priceRatio < 0.6) || (priceRatio > 1.0 && priceRatio <= 1.2)) {
    return 80;
  }
  
  // Acceptable: 20-40% or 120-150% of budget
  if ((priceRatio >= 0.2 && priceRatio < 0.4) || (priceRatio > 1.2 && priceRatio <= 1.5)) {
    return 60;
  }
  
  // Poor fit: outside range
  return 30;
}

/**
 * Calculate hybrid score combining all factors
 * 
 * Formula:
 * finalScore = (
 *   personalizationScore * 0.4 +  // ChatGPT match score
 *   popularityScore * 0.3 +        // Review count, cached popularity
 *   qualityScore * 0.2 +           // Rating
 *   priceFitScore * 0.1            // Budget alignment
 * )
 */
export function calculateHybridScore(
  product: NormalizedProduct,
  personalizationScore: number, // From ChatGPT (0-100)
  isBestseller: boolean,
  cachedPopularity?: ProductPopularity,
  budgetCents?: number
): ScoredProduct {
  const qualityScore = calculateQualityScore(product);
  const popularityScore = calculatePopularityScore(product, cachedPopularity);
  const priceFitScore = budgetCents 
    ? calculatePriceFitScore(product, budgetCents)
    : 50; // Default if no budget

  // Bestseller bonus (+5 points to popularity)
  const adjustedPopularityScore = isBestseller 
    ? Math.min(popularityScore + 5, 60)
    : popularityScore;

  // Calculate final score
  const finalScore = (
    personalizationScore * 0.4 +
    adjustedPopularityScore * 0.3 +
    qualityScore * 0.2 +
    priceFitScore * 0.1
  );

  return {
    product,
    finalScore,
    personalizationScore,
    popularityScore: adjustedPopularityScore,
    qualityScore,
    priceFitScore,
    isBestseller,
  };
}

/**
 * Score multiple products with hybrid algorithm
 */
export function scoreProducts(
  products: NormalizedProduct[],
  personalizationScores: Map<string, number>, // ASIN -> ChatGPT score
  bestsellerAsins: Set<string>,
  cachedPopularities: Map<string, ProductPopularity>,
  budgetCents?: number
): ScoredProduct[] {
  return products.map(product => {
    const personalizationScore = personalizationScores.get(product.retailerProductId) || 50;
    const isBestseller = bestsellerAsins.has(product.retailerProductId);
    const cachedPopularity = cachedPopularities.get(product.retailerProductId);

    return calculateHybridScore(
      product,
      personalizationScore,
      isBestseller,
      cachedPopularity,
      budgetCents
    );
  }).sort((a, b) => b.finalScore - a.finalScore);
}
