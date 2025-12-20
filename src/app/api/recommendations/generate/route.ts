import { NextRequest, NextResponse } from 'next/server';
import { Recipient, Occasion } from '@/lib/types/onboarding';
import { NormalizedProduct, RecommendationsByRecipient, LanedRecommendations } from '@/lib/types/product';
import { 
  searchProducts, 
  getBestsellersForRecipient, 
  getBestsellerCategoriesForRecipient 
} from '@/lib/api/rapidapi';
import { filterAndScoreProducts } from '@/lib/api/chatgpt';
import { FEATURES } from '@/lib/config/api';
import { 
  getCachedBestsellers, 
  cacheBestsellers, 
  getCachedProduct,
  batchCacheProducts 
} from '@/lib/firebase/products';
import { scoreProducts } from '@/lib/api/recommendations/scoring';
import { generateSearchQueries, isProductRelevant } from '@/lib/api/recommendations/queryGenerator';
import { 
  ALL_GIFTS, 
  CuratedGift, 
  RecipientType 
} from '@/lib/data/giftDatabase';
import { logRecommendationGeneration, logToConsole, type RecommendationLog } from '@/lib/firebase/recommendationLogging';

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
    const trackingData: Record<string, {
      searchQueries: Array<{ query: string; category?: string; reasoning: string }>;
      sources: { bestsellers: number; searchResults: number; cached: number; productSources: Record<string, 'bestseller' | 'search' | 'cached'> };
      scoring: { chatGptScores: Record<string, number>; hybridScores: Record<string, number>; laneAssignments: Record<string, 'safe' | 'personalized' | 'unique'> };
      bestsellerAsins: string[];
    }> = {};

    for (const recipient of recipients) {
      console.log(`[API] Generating recommendations for recipient: ${recipient.name}`);
      const { recommendations: recipientRecs, tracking } = await generateForRecipient(
        recipient, 
        occasion || 'just_because',
        isPrimeMember
      );
      recommendations[recipient.id] = recipientRecs;
      if (tracking) {
        trackingData[recipient.id] = tracking;
      }
      console.log(`[API] Generated ${recipientRecs.items.length} products for ${recipient.name}`);
    }

    console.log('[API] ========================================');
    console.log('[API] Recommendations generated successfully');
    console.log('[API] ========================================');
    
    return NextResponse.json({ 
      recommendations,
      tracking: trackingData,
    });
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
): Promise<{
  recommendations: LanedRecommendations;
  tracking?: {
    searchQueries: Array<{ query: string; category?: string; reasoning: string }>;
    sources: { bestsellers: number; searchResults: number; cached: number; productSources: Record<string, 'bestseller' | 'search' | 'cached'> };
    scoring: { chatGptScores: Record<string, number>; hybridScores: Record<string, number>; laneAssignments: Record<string, 'safe' | 'personalized' | 'unique'> };
    bestsellerAsins: string[];
  };
}> {
  console.log(`[API] generateForRecipient: ${recipient.name} (Prime: ${userIsPrime})`);
  
  // Try API-based approach first, fallback to static database
  if (FEATURES.rapidApiEnabled) {
    try {
      const result = await generateWithAPI(recipient, occasion, userIsPrime);
      return { recommendations: result.recommendations, tracking: result.tracking };
    } catch (error) {
      console.error('[API] API-based generation failed, falling back to static database:', error);
      // Fall through to static database fallback
    }
  }
  
  // Fallback to static database
  console.log('[API] Using static database fallback');
  const staticRecs = await generateWithStaticDatabase(recipient, occasion);
  return { recommendations: staticRecs };
}

/**
 * Generate recommendations using RapidAPI + ChatGPT + Bestsellers + Caching
 * 
 * FLOW:
 * 1. Fetch bestsellers (from cache or API) → Proven popular products
 * 2. RapidAPI Search → Gets personalized products from Amazon
 * 3. Combine and deduplicate → Merge bestsellers + search results
 * 4. ChatGPT Filtering → Scores products considering popularity
 * 5. Hybrid Scoring → Combines ChatGPT score with popularity metrics
 * 6. Lane Assignment → Organizes into safe/personalized/unique
 */
async function generateWithAPI(
  recipient: Recipient,
  occasion: Occasion,
  userIsPrime?: boolean
): Promise<{
  recommendations: LanedRecommendations;
  tracking: {
    searchQueries: Array<{ query: string; category?: string; reasoning: string }>;
    sources: { bestsellers: number; searchResults: number; cached: number; productSources: Record<string, 'bestseller' | 'search' | 'cached'> };
    scoring: { chatGptScores: Record<string, number>; hybridScores: Record<string, number>; laneAssignments: Record<string, 'safe' | 'personalized' | 'unique'> };
    bestsellerAsins: string[];
  };
}> {
  const startTime = Date.now();
  console.log('[API] generateWithAPI: Using RapidAPI + ChatGPT + Bestsellers + Caching');
  
  // Initialize log data structure
  const logData: Partial<RecommendationLog> = {
    userPreferences: {
      recipient: {
        id: recipient.id,
        name: recipient.name,
        relationship: recipient.relationship,
        ageRange: recipient.ageRange,
        interests: recipient.interests,
        vibeTags: recipient.vibeTags,
        budgetCents: recipient.budgetCents,
        needByDate: recipient.needByDate,
        sliders: recipient.sliders,
      },
      occasion,
      isPrimeMember: userIsPrime,
    },
    chatgpt: {},
    rapidapi: {},
    finalRecommendations: {
      totalProducts: 0,
      products: [],
      laneDistribution: { safe: 0, personalized: 0, unique: 0 },
    },
    metadata: {
      generatedAt: new Date(),
      processingTimeMs: 0,
    },
  };
  
  // Step 1: Fetch bestsellers (check cache first, then API)
  console.log('[API] Step 1: Fetching bestsellers...');
  let bestsellers: NormalizedProduct[] = [];
  const bestsellerAsins = new Set<string>();
  const bestsellerLogs: RecommendationLog['rapidapi']['bestsellers'] = [];
  
  try {
    // Try to get from cache first
    const categories = ['toys-and-games', 'automotive', 'sporting-goods', 'lawn-garden', 'fashion', 'books'];
    const relevantCategories = getBestsellerCategoriesForRecipient(recipient);
    
    for (const category of relevantCategories) {
      const cached = await getCachedBestsellers(category);
      if (cached && cached.expiresAt && cached.expiresAt.toMillis() > Date.now()) {
        console.log(`[API] Using cached bestsellers for category: ${category}`);
        bestsellers.push(...cached.products);
        cached.products.forEach((p: NormalizedProduct) => bestsellerAsins.add(p.retailerProductId));
      } else {
        // Fetch from API and cache - INCREASED LIMIT
        console.log(`[API] Fetching bestsellers from API for category: ${category}`);
        const categoryBestsellers = await getBestsellersForRecipient(recipient, 30, userIsPrime);
        bestsellers.push(...categoryBestsellers);
        categoryBestsellers.forEach((p: NormalizedProduct) => bestsellerAsins.add(p.retailerProductId));
        
        // Log bestseller data
        bestsellerLogs.push({
          category,
          productsReturned: categoryBestsellers.length,
          products: categoryBestsellers.slice(0, 10).map(p => ({
            asin: p.retailerProductId,
            title: p.title,
            price: p.price.amountCents,
            rating: p.rating,
            reviewCount: p.reviewCount,
          })),
          timestamp: new Date(),
        });
        
        // Cache the results
        await cacheBestsellers(category, categoryBestsellers);
      }
    }
    
    // If no cached bestsellers, fetch directly - INCREASED LIMIT
    if (bestsellers.length === 0) {
      bestsellers = await getBestsellersForRecipient(recipient, 50, userIsPrime);
      bestsellers.forEach(p => bestsellerAsins.add(p.retailerProductId));
      
      bestsellerLogs.push({
        category: 'general',
        productsReturned: bestsellers.length,
        products: bestsellers.slice(0, 10).map(p => ({
          asin: p.retailerProductId,
          title: p.title,
          price: p.price.amountCents,
          rating: p.rating,
          reviewCount: p.reviewCount,
        })),
        timestamp: new Date(),
      });
    }
    
    logData.rapidapi!.bestsellers = bestsellerLogs;
    console.log(`[API] Step 1 Complete: Got ${bestsellers.length} bestsellers`);
  } catch (error) {
    console.warn('[API] Error fetching bestsellers, continuing without them:', error);
  }
  
  // Step 2: Generate smart search queries using ChatGPT
  console.log('[API] Step 2a: Generating smart search queries...');
  const searchQueryStartTime = Date.now();
  const searchQueries = await generateSearchQueries(recipient, occasion, (prompt, response, tokensUsed) => {
    // Store ChatGPT search query generation data
    logData.chatgpt!.searchQueryGeneration = {
      prompt,
      response,
      timestamp: new Date(),
      tokensUsed,
    };
  });
  console.log(`[API] Generated ${searchQueries.length} search queries`);
  
  // Step 2b: Search for personalized products using RapidAPI with smart queries
  console.log('[API] Step 2b: Calling RapidAPI search with smart queries...');
  let searchProducts_results: NormalizedProduct[] = [];
  const searchQueryLogs: RecommendationLog['rapidapi']['searchQueries'] = [];
  
  // Use first smart query (most relevant) - INCREASED LIMIT
  if (searchQueries.length > 0) {
    const primaryQuery = searchQueries[0];
    console.log(`[API] Using primary query: "${primaryQuery.query}" (${primaryQuery.reasoning})`);
    const primaryResults = await searchProducts(recipient, occasion, 50, userIsPrime, primaryQuery.query);
    searchProducts_results.push(...primaryResults);
    
    searchQueryLogs.push({
      query: primaryQuery.query,
      category: primaryQuery.category,
      productsReturned: primaryResults.length,
      products: primaryResults.slice(0, 10).map(p => ({
        asin: p.retailerProductId,
        title: p.title,
        price: p.price.amountCents,
        rating: p.rating,
        reviewCount: p.reviewCount,
      })),
      timestamp: new Date(),
    });
  }
  
  // Use additional queries if we need more products - INCREASED LIMITS
  if (searchProducts_results.length < 60 && searchQueries.length > 1) {
    // Run additional queries in parallel for speed
    const additionalQueries = searchQueries.slice(1, 4).map(async (query) => {
      try {
        const results = await searchProducts(recipient, occasion, 30, userIsPrime, query.query);
        
        searchQueryLogs.push({
          query: query.query,
          category: query.category,
          productsReturned: results.length,
          products: results.slice(0, 10).map(p => ({
            asin: p.retailerProductId,
            title: p.title,
            price: p.price.amountCents,
            rating: p.rating,
            reviewCount: p.reviewCount,
          })),
          timestamp: new Date(),
        });
        
        return results;
      } catch (error) {
        console.warn(`[API] Error with query "${query.query}":`, error);
        return [];
      }
    });
    
    const additionalResults = await Promise.all(additionalQueries);
    additionalResults.forEach(results => {
      searchProducts_results.push(...results);
    });
    
    // Limit total to reasonable amount
    if (searchProducts_results.length > 100) {
      searchProducts_results = searchProducts_results.slice(0, 100);
    }
  }
  
  logData.rapidapi!.searchQueries = searchQueryLogs;
  
  // Filter products for relevance before combining
  const relevantSearchProducts = searchProducts_results.filter(p => isProductRelevant(p, recipient));
  console.log(`[API] Step 2 Complete: Got ${searchProducts_results.length} products, ${relevantSearchProducts.length} relevant`);
  
  if (relevantSearchProducts.length === 0 && bestsellers.length === 0) {
    console.error('[API] ERROR: No products found from RapidAPI or bestsellers');
    throw new Error('No products found from API');
  }
  
  // Step 3: Combine bestsellers + search results (deduplicate by ASIN)
  // Prioritize search results over bestsellers since they're more personalized
  console.log('[API] Step 3: Combining bestsellers + search results...');
  const allProductsMap = new Map<string, NormalizedProduct>();
  
  // Add search results first (they're more personalized)
  relevantSearchProducts.forEach(p => {
    allProductsMap.set(p.retailerProductId, p);
  });
  
  // Add bestsellers (don't overwrite search results, but fill gaps)
  // Only add bestsellers that are relevant
  const relevantBestsellers = bestsellers.filter(p => isProductRelevant(p, recipient));
  relevantBestsellers.forEach(p => {
    if (!allProductsMap.has(p.retailerProductId)) {
      allProductsMap.set(p.retailerProductId, p);
    }
  });
  
  const allProducts = Array.from(allProductsMap.values());
  console.log(`[API] Step 3 Complete: Combined to ${allProducts.length} unique products (${relevantBestsellers.length} relevant bestsellers, ${relevantSearchProducts.length} relevant search)`);
  
  // If we don't have enough products, log a warning
  if (allProducts.length < 10) {
    console.warn(`[API] WARNING: Only ${allProducts.length} relevant products found. Consider expanding search.`);
  }
  
  // Step 4: Get cached popularity data
  console.log('[API] Step 4: Fetching cached popularity data...');
  const cachedPopularities = new Map<string, any>();
  for (const product of allProducts) {
    try {
      const cached = await getCachedProduct(product.retailerProductId);
      if (cached) {
        cachedPopularities.set(product.retailerProductId, cached);
      }
    } catch (error) {
      // Continue if cache fetch fails
    }
  }
  console.log(`[API] Step 4 Complete: Found ${cachedPopularities.size} cached products`);
  
  // Step 5: Filter and score using ChatGPT (with bestseller info)
  console.log('[API] Step 5: Calling ChatGPT for filtering/scoring...');
  const chatGptScored = await filterAndScoreProducts(
    allProducts, 
    recipient, 
    occasion, 
    bestsellerAsins,
    (prompt, response, tokensUsed) => {
      // Store ChatGPT product scoring data
      logData.chatgpt!.productScoring = {
        prompt,
        response: response.map(r => ({
          asin: r.product.retailerProductId,
          score: r.score,
          lane: r.lane,
          whyThisFits: r.whyThisFits,
        })),
        timestamp: new Date(),
        tokensUsed,
        productsScored: allProducts.length,
      };
    }
  );
  console.log(`[API] Step 5 Complete: ChatGPT scored ${chatGptScored.length} products`);
  
  // Step 6: Apply hybrid scoring (combines ChatGPT score with popularity)
  console.log('[API] Step 6: Applying hybrid scoring...');
  const personalizationScores = new Map<string, number>();
  chatGptScored.forEach(({ product, score }) => {
    personalizationScores.set(product.retailerProductId, score);
  });
  
  const hybridScored = scoreProducts(
    allProducts,
    personalizationScores,
    bestsellerAsins,
    cachedPopularities,
    recipient.budgetCents
  );
  
  console.log(`[API] Step 6 Complete: Hybrid scored ${hybridScored.length} products`);
  
  // Cache products for future use - INCREASED CACHE SIZE
  try {
    await batchCacheProducts(allProducts.slice(0, 50), 'mixed');
  } catch (error) {
    console.warn('[API] Error caching products:', error);
  }
  
  // Step 7: Organize into lanes using ChatGPT lane assignments + hybrid scores
  console.log('[API] Step 7: Organizing products into lanes...');
  const safeProducts: NormalizedProduct[] = [];
  const personalizedProducts: NormalizedProduct[] = [];
  const uniqueProducts: NormalizedProduct[] = [];
  
  // Create map of ChatGPT lane assignments
  const laneMap = new Map<string, 'safe' | 'personalized' | 'unique'>();
  chatGptScored.forEach(({ product, lane }) => {
    laneMap.set(product.retailerProductId, lane);
  });
  
  // Sort by hybrid score and assign to lanes - INCREASED TO 15 PRODUCTS PER LANE (45 total)
  const PRODUCTS_PER_LANE = 15;
  const TOTAL_PRODUCTS_TO_CONSIDER = PRODUCTS_PER_LANE * 3; // 45 products
  
  for (const { product, finalScore } of hybridScored.slice(0, TOTAL_PRODUCTS_TO_CONSIDER)) {
    const lane = laneMap.get(product.retailerProductId) || 'safe';
    
    if (lane === 'safe' && safeProducts.length < PRODUCTS_PER_LANE) {
      safeProducts.push(product);
    } else if (lane === 'personalized' && personalizedProducts.length < PRODUCTS_PER_LANE) {
      personalizedProducts.push(product);
    } else if (lane === 'unique' && uniqueProducts.length < PRODUCTS_PER_LANE) {
      uniqueProducts.push(product);
    }
    
    if (safeProducts.length >= PRODUCTS_PER_LANE && personalizedProducts.length >= PRODUCTS_PER_LANE && uniqueProducts.length >= PRODUCTS_PER_LANE) {
      break;
    }
  }
  
  // Fill remaining slots if needed (prioritize by hybrid score)
  const allAssigned = [...safeProducts, ...personalizedProducts, ...uniqueProducts];
  if (allAssigned.length < PRODUCTS_PER_LANE * 3) {
    for (const { product, finalScore } of hybridScored) {
      if (allAssigned.find(p => p.id === product.id)) continue;
      
      const lane = laneMap.get(product.retailerProductId) || 'safe';
      
      if (safeProducts.length < PRODUCTS_PER_LANE && lane === 'safe') {
        safeProducts.push(product);
      } else if (personalizedProducts.length < PRODUCTS_PER_LANE && lane === 'personalized') {
        personalizedProducts.push(product);
      } else if (uniqueProducts.length < PRODUCTS_PER_LANE && lane === 'unique') {
        uniqueProducts.push(product);
      } else if (safeProducts.length < PRODUCTS_PER_LANE) {
        safeProducts.push(product);
      } else if (personalizedProducts.length < PRODUCTS_PER_LANE) {
        personalizedProducts.push(product);
      } else if (uniqueProducts.length < PRODUCTS_PER_LANE) {
        uniqueProducts.push(product);
      }
      
      if (safeProducts.length >= PRODUCTS_PER_LANE && personalizedProducts.length >= PRODUCTS_PER_LANE && uniqueProducts.length >= PRODUCTS_PER_LANE) {
        break;
      }
    }
  }
  
  const finalProducts = [...safeProducts, ...personalizedProducts, ...uniqueProducts];
  
  // Create final score map for logging
  const finalScoreMap = new Map<string, number>();
  hybridScored.forEach(({ product, finalScore }) => {
    finalScoreMap.set(product.retailerProductId, finalScore);
  });
  
  // Build final recommendations log
  logData.finalRecommendations = {
    totalProducts: finalProducts.length,
    products: finalProducts.map(p => {
      const chatGptResult = chatGptScored.find(c => c.product.retailerProductId === p.retailerProductId);
      return {
        id: p.id,
        asin: p.retailerProductId,
        title: p.title,
        price: p.price.amountCents,
        rating: p.rating,
        reviewCount: p.reviewCount,
        lane: chatGptResult?.lane || 'safe',
        whyThisFits: chatGptResult?.whyThisFits || p.whyThisFits || 'Great gift option.',
        finalScore: finalScoreMap.get(p.retailerProductId),
      };
    }),
    laneDistribution: {
      safe: safeProducts.length,
      personalized: personalizedProducts.length,
      unique: uniqueProducts.length,
    },
  };
  
  logData.metadata!.processingTimeMs = Date.now() - startTime;
  
  console.log('[API] Step 7 Complete: Lane distribution:', {
    safe: safeProducts.length,
    personalized: personalizedProducts.length,
    unique: uniqueProducts.length,
    total: finalProducts.length,
    bestsellersIncluded: finalProducts.filter(p => bestsellerAsins.has(p.retailerProductId)).length,
  });
  
  // Log to console and Firebase
  try {
    const completeLog = logData as RecommendationLog;
    logToConsole(completeLog);
    
    // Try to get userId from request headers if available
    // For now, log anonymously (can be enhanced later)
    await logRecommendationGeneration(completeLog);
    console.log('[API] Recommendation log saved to Firebase');
  } catch (error) {
    console.error('[API] Error logging recommendation data:', error);
    // Don't fail the request if logging fails
  }
  
  console.log('[API] generateWithAPI: COMPLETE');
  
  // Build product sources map
  const productSources: Record<string, 'bestseller' | 'search' | 'cached'> = {};
  finalProducts.forEach(p => {
    if (bestsellerAsins.has(p.retailerProductId)) {
      productSources[p.id] = 'bestseller';
    } else if (relevantSearchProducts.find(sp => sp.retailerProductId === p.retailerProductId)) {
      productSources[p.id] = 'search';
    } else {
      productSources[p.id] = 'cached';
    }
  });
  
  return {
    recommendations: {
      recipientId: recipient.id,
      generatedAt: new Date().toISOString(),
      items: finalProducts,
      lanes: {
        safe: safeProducts.map(p => p.id),
        personalized: personalizedProducts.map(p => p.id),
        unique: uniqueProducts.map(p => p.id),
      },
    },
    tracking: {
      searchQueries: searchQueries.map(q => ({
        query: q.query,
        category: q.category,
        reasoning: q.reasoning,
      })),
      sources: {
        bestsellers: bestsellers.length,
        searchResults: searchProducts_results.length,
        cached: cachedPopularities.size,
        productSources,
      },
      scoring: {
        chatGptScores: Object.fromEntries(personalizationScores),
        hybridScores: Object.fromEntries(hybridScored.map(({ product, finalScore }) => [product.id, finalScore])),
        laneAssignments: Object.fromEntries(laneMap),
      },
      bestsellerAsins: Array.from(bestsellerAsins),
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

