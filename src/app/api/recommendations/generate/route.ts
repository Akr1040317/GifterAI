import { NextRequest, NextResponse } from 'next/server';
import { Recipient, Occasion } from '@/lib/types/onboarding';
import { NormalizedProduct, RecommendationsByRecipient, LanedRecommendations } from '@/lib/types/product';
import { searchProducts } from '@/lib/api/rapidapi';
import { filterAndScoreProducts } from '@/lib/api/chatgpt';
import { FEATURES } from '@/lib/config/api';
import { 
  ALL_GIFTS, 
  CuratedGift, 
  RecipientType 
} from '@/lib/data/giftDatabase';

interface GenerateRequest {
  recipients: Recipient[];
  occasion?: Occasion;
  isPrimeMember?: boolean;
}

export async function POST(request: NextRequest) {
  console.log('[API] ========================================');
  console.log('[API] /api/recommendations/generate: REQUEST RECEIVED');
  console.log('[API] ========================================');
  
  try {
    const body: GenerateRequest = await request.json();
    const { recipients, occasion, isPrimeMember } = body;

    console.log('[API] Request body:', {
      recipientCount: recipients.length,
      occasion: occasion || 'just_because',
      isPrimeMember,
    });

    if (!recipients || recipients.length === 0) {
      console.error('[API] ERROR: No recipients provided');
      return NextResponse.json(
        { error: 'At least one recipient is required' },
        { status: 400 }
      );
    }

    // Generate recommendations for each recipient
    const recommendations: RecommendationsByRecipient = {};

    for (const recipient of recipients) {
      console.log(`[API] Generating recommendations for recipient: ${recipient.name}`);
      const recipientRecs = await generateForRecipient(
        recipient, 
        occasion || 'just_because',
        isPrimeMember
      );
      recommendations[recipient.id] = recipientRecs;
      console.log(`[API] Generated ${recipientRecs.items.length} products for ${recipient.name}`);
    }

    console.log('[API] ========================================');
    console.log('[API] Recommendations generated successfully');
    console.log('[API] ========================================');
    
    return NextResponse.json({ recommendations });
  } catch (error) {
    console.error('[API] ERROR generating recommendations:', error);
    return NextResponse.json(
      { error: 'Failed to generate recommendations' },
      { status: 500 }
    );
  }
}

async function generateForRecipient(
  recipient: Recipient,
  occasion: Occasion,
  userIsPrime?: boolean
): Promise<LanedRecommendations> {
  console.log(`[API] generateForRecipient: ${recipient.name} (Prime: ${userIsPrime})`);
  
  // Try API-based approach first, fallback to static database
  if (FEATURES.rapidApiEnabled) {
    try {
      return await generateWithAPI(recipient, occasion, userIsPrime);
    } catch (error) {
      console.error('[API] API-based generation failed, falling back to static database:', error);
      // Fall through to static database fallback
    }
  }
  
  // Fallback to static database
  console.log('[API] Using static database fallback');
  return generateWithStaticDatabase(recipient, occasion);
}

/**
 * Generate recommendations using RapidAPI + ChatGPT
 * 
 * FLOW:
 * 1. RapidAPI Search → Gets 50 products from Amazon
 * 2. ChatGPT Filtering → Scores and filters to top 18 products
 * 3. Lane Assignment → Organizes into safe/personalized/unique
 */
async function generateWithAPI(
  recipient: Recipient,
  occasion: Occasion,
  userIsPrime?: boolean
): Promise<LanedRecommendations> {
  console.log('[API] generateWithAPI: Using RapidAPI + ChatGPT');
  
  // Step 1: Search for products using RapidAPI
  console.log('[API] Step 1: Calling RapidAPI search...');
  const products = await searchProducts(recipient, occasion, 50, userIsPrime);
  console.log(`[API] Step 1 Complete: Got ${products.length} products from RapidAPI`);
  
  if (products.length === 0) {
    console.error('[API] ERROR: No products found from RapidAPI');
    throw new Error('No products found from API');
  }
  
  // Step 2: Filter and score using ChatGPT (or fallback scoring)
  console.log('[API] Step 2: Calling ChatGPT for filtering/scoring...');
  const scoredProducts = await filterAndScoreProducts(products, recipient, occasion);
  console.log(`[API] Step 2 Complete: ChatGPT scored ${scoredProducts.length} products`);
  
  // Step 3: Organize into lanes
  console.log('[API] Step 3: Organizing products into lanes...');
  const safeProducts: NormalizedProduct[] = [];
  const personalizedProducts: NormalizedProduct[] = [];
  const uniqueProducts: NormalizedProduct[] = [];
  
  for (const { product, lane } of scoredProducts.slice(0, 18)) {
    if (lane === 'safe' && safeProducts.length < 6) {
      safeProducts.push(product);
    } else if (lane === 'personalized' && personalizedProducts.length < 6) {
      personalizedProducts.push(product);
    } else if (lane === 'unique' && uniqueProducts.length < 6) {
      uniqueProducts.push(product);
    }
  }
  
  // Fill remaining slots if needed
  const allProducts = [...safeProducts, ...personalizedProducts, ...uniqueProducts];
  if (allProducts.length < 18) {
    for (const { product, lane } of scoredProducts.slice(allProducts.length)) {
      if (safeProducts.length < 6 && !safeProducts.includes(product)) {
        safeProducts.push(product);
      } else if (personalizedProducts.length < 6 && !personalizedProducts.includes(product)) {
        personalizedProducts.push(product);
      } else if (uniqueProducts.length < 6 && !uniqueProducts.includes(product)) {
        uniqueProducts.push(product);
      }
      if (allProducts.length >= 18) break;
    }
  }
  
  const finalProducts = [...safeProducts, ...personalizedProducts, ...uniqueProducts];
  
  console.log('[API] Step 3 Complete: Lane distribution:', {
    safe: safeProducts.length,
    personalized: personalizedProducts.length,
    unique: uniqueProducts.length,
    total: finalProducts.length,
  });
  
  console.log('[API] generateWithAPI: COMPLETE');
  
  return {
    recipientId: recipient.id,
    generatedAt: new Date().toISOString(),
    items: finalProducts,
    lanes: {
      safe: safeProducts.map(p => p.id),
      personalized: personalizedProducts.map(p => p.id),
      unique: uniqueProducts.map(p => p.id),
    },
  };
}

/**
 * Fallback: Generate recommendations using static database
 */
function generateWithStaticDatabase(
  recipient: Recipient,
  occasion: Occasion
): Promise<LanedRecommendations> {
  // Map relationship to recipient type for filtering
  const recipientTypeMap: Record<string, RecipientType> = {
    parent: 'parents',
    sibling: 'friend',
    spouse: 'him',
    partner: 'him',
    child: 'kids',
    grandparent: 'grandparents',
    friend: 'friend',
    coworker: 'coworker',
    boss: 'coworker',
    teacher: 'coworker',
    neighbor: 'friend',
    in_law: 'parents',
  };
  
  const recipientType = recipientTypeMap[recipient.relationship] || 'friend';
  
  // Filter gifts within budget (allow up to 20% over for flexibility)
  const budgetGifts = ALL_GIFTS.filter(
    g => g.price.amountCents <= recipient.budgetCents * 1.2
  );
  
  // Score all gifts
  const scoredGifts = budgetGifts.map(gift => ({
    gift,
    score: scoreGift(gift, recipient, occasion, recipientType),
  }));
  
  // Sort by score
  scoredGifts.sort((a, b) => b.score - a.score);
  
  // Select top gifts for each lane
  const safeGifts: CuratedGift[] = [];
  const personalizedGifts: CuratedGift[] = [];
  const uniqueGifts: CuratedGift[] = [];
  
  for (const { gift, score } of scoredGifts) {
    // Skip if already added to a lane
    if ([...safeGifts, ...personalizedGifts, ...uniqueGifts].includes(gift)) continue;
    
    // Determine which lane based on characteristics
    const hasHighRating = (gift.rating || 0) >= 4.5;
    const hasHighReviews = (gift.reviewCount || 0) >= 10000;
    const matchesInterests = recipient.interests.some(interest =>
      gift.interests.some(gi => gi.toLowerCase().includes(interest.toLowerCase())) ||
      (gift.tags || []).some(t => t.toLowerCase().includes(interest.toLowerCase()))
    );
    const matchesVibes = recipient.vibeTags.some(vibe =>
      gift.vibes.includes(vibe as any)
    );
    
    // Safe: High rating + high reviews + broad appeal
    if (safeGifts.length < 6 && hasHighRating && hasHighReviews) {
      safeGifts.push(gift);
    }
    // Personalized: Matches interests
    else if (personalizedGifts.length < 6 && matchesInterests) {
      personalizedGifts.push(gift);
    }
    // Unique: Matches vibes, lower review count (niche)
    else if (uniqueGifts.length < 6 && (matchesVibes || (gift.reviewCount || 0) < 50000)) {
      uniqueGifts.push(gift);
    }
    
    // Stop if all lanes are full
    if (safeGifts.length >= 6 && personalizedGifts.length >= 6 && uniqueGifts.length >= 6) {
      break;
    }
  }
  
  // Ensure we have at least some gifts in each lane
  const allItems = [...safeGifts, ...personalizedGifts, ...uniqueGifts];
  if (allItems.length < 6) {
    // Add more from top scored if we don't have enough
    for (const { gift } of scoredGifts.slice(0, 18)) {
      if (!allItems.includes(gift)) {
        if (safeGifts.length < 6) safeGifts.push(gift);
        else if (personalizedGifts.length < 6) personalizedGifts.push(gift);
        else if (uniqueGifts.length < 6) uniqueGifts.push(gift);
      }
    }
  }
  
  // Convert to NormalizedProduct with explanations
  const toProduct = (gift: CuratedGift): NormalizedProduct => ({
    id: gift.id,
    retailer: gift.retailer,
    retailerProductId: gift.retailerProductId,
    title: gift.title,
    brand: gift.brand,
    imageUrl: gift.imageUrl,
    price: gift.price,
    rating: gift.rating,
    reviewCount: gift.reviewCount,
    availability: gift.availability,
    delivery: gift.delivery,
    productUrl: gift.productUrl,
    whyThisFits: generateExplanation(gift, recipient),
    tags: gift.tags,
  });
  
  const allProducts = [...safeGifts, ...personalizedGifts, ...uniqueGifts].map(toProduct);
  
  return Promise.resolve({
    recipientId: recipient.id,
    generatedAt: new Date().toISOString(),
    items: allProducts,
    lanes: {
      safe: safeGifts.map(g => g.id),
      personalized: personalizedGifts.map(g => g.id),
      unique: uniqueGifts.map(g => g.id),
    },
  });
}

/**
 * Score a gift based on how well it matches the recipient profile
 */
function scoreGift(
  gift: CuratedGift,
  recipient: Recipient,
  occasion: Occasion,
  recipientType: RecipientType
): number {
  let score = 0;
  
  // Recipient type match (30 points)
  if (gift.recipientTypes.includes(recipientType)) {
    score += 30;
  }
  
  // Occasion match (20 points)
  if (gift.occasions.includes(occasion)) {
    score += 20;
  }
  
  // Interest matches (15 points each, max 45)
  const interestMatches = recipient.interests.filter(interest =>
    gift.interests.some(gi => gi.toLowerCase().includes(interest.toLowerCase())) ||
    (gift.tags || []).some(t => t.toLowerCase().includes(interest.toLowerCase()))
  );
  score += Math.min(interestMatches.length * 15, 45);
  
  // Vibe matches (10 points each, max 30)
  const vibeMatches = recipient.vibeTags.filter(vibe =>
    gift.vibes.includes(vibe as any)
  );
  score += Math.min(vibeMatches.length * 10, 30);
  
  // Rating bonus (up to 20 points)
  if (gift.rating) {
    score += (gift.rating - 4) * 20; // 4.5 rating = 10 points, 5.0 = 20 points
  }
  
  // Price fit (20 points if within 60-100% of budget)
  const priceRatio = gift.price.amountCents / recipient.budgetCents;
  if (priceRatio >= 0.6 && priceRatio <= 1.0) {
    score += 20;
  } else if (priceRatio < 0.6 && priceRatio >= 0.3) {
    score += 10;
  }
  
  // Slider preferences
  const { practicalSentimental, safeUnique, budgetPremium } = recipient.sliders;
  
  // Practical vs Sentimental (based on category)
  const practicalCategories = ['tech', 'kitchen', 'fitness', 'outdoor'];
  const sentimentalCategories = ['books', 'home', 'beauty', 'fashion'];
  if (practicalSentimental < 50 && practicalCategories.includes(gift.category)) {
    score += 10;
  } else if (practicalSentimental > 50 && sentimentalCategories.includes(gift.category)) {
    score += 10;
  }
  
  // Budget vs Premium (based on price and brand)
  if (budgetPremium > 60 && gift.price.amountCents > recipient.budgetCents * 0.7) {
    score += 10; // Prefers premium, gift is higher end
  } else if (budgetPremium < 40 && gift.price.amountCents < recipient.budgetCents * 0.5) {
    score += 10; // Prefers budget-friendly
  }
  
  return score;
}

function generateExplanation(
  gift: CuratedGift,
  recipient: Recipient
): string {
  // If the gift already has a good explanation, use it
  if (gift.whyThisFits && gift.whyThisFits.length > 10) {
    return gift.whyThisFits;
  }
  
  const reasons: string[] = [];

  // Check for interest matches
  const matchedInterests = recipient.interests.filter((interest) =>
    gift.interests.some((gi) => gi.toLowerCase().includes(interest.toLowerCase())) ||
    (gift.tags || []).some((tag) => tag.toLowerCase().includes(interest.toLowerCase()))
  );

  if (matchedInterests.length > 0) {
    reasons.push(`matches their interest in ${matchedInterests[0]}`);
  }

  // Check rating
  if (gift.rating && gift.rating >= 4.5) {
    reasons.push('highly rated');
  }

  // Check reviews
  if (gift.reviewCount && gift.reviewCount >= 10000) {
    reasons.push('popular choice');
  }

  // Check price
  const priceRatio = gift.price.amountCents / recipient.budgetCents;
  if (priceRatio >= 0.8 && priceRatio <= 1.0) {
    reasons.push('great value for budget');
  } else if (priceRatio < 0.5) {
    reasons.push('budget-friendly option');
  }

  // Check vibe matches
  const matchedVibes = recipient.vibeTags.filter((vibe) =>
    gift.vibes.includes(vibe as any)
  );
  
  if (matchedVibes.length > 0) {
    const vibeLabels: Record<string, string> = {
      tech_savvy: 'tech-forward',
      outdoorsy: 'outdoor',
      foodie: 'foodie',
      bookworm: 'literary',
      gamer: 'gamer',
      sporty: 'athletic',
      cozy: 'cozy',
      minimalist: 'minimalist',
      luxurious: 'premium',
      creative: 'creative',
      practical: 'practical',
      trendy: 'trendy',
    };
    const vibeLabel = vibeLabels[matchedVibes[0]] || matchedVibes[0];
    reasons.push(`fits their ${vibeLabel} style`);
  }

  // Build explanation
  if (reasons.length === 0) {
    return gift.whyThisFits || `Great ${gift.brand || ''} gift for any occasion.`;
  }

  const uniqueReasons = [...new Set(reasons)].slice(0, 2);
  return uniqueReasons.join(' • ') + '.';
}

