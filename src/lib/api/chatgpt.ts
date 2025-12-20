/**
 * ChatGPT API Client
 * Handles product filtering, scoring, and explanation generation
 */

import { OPENAI_API_KEY, API_CONFIG } from '@/lib/config/api';
import { NormalizedProduct } from '@/lib/types/product';
import { Recipient, Occasion } from '@/lib/types/onboarding';

interface ScoredProduct {
  product: NormalizedProduct;
  score: number;
  lane: 'safe' | 'personalized' | 'unique';
  whyThisFits: string;
}

interface ChatGPTResponse {
  products: Array<{
    asin: string;
    score: number;
    lane: 'safe' | 'personalized' | 'unique';
    whyThisFits: string;
  }>;
}

/**
 * Filter and score products using ChatGPT
 * 
 * WHEN THIS IS CALLED:
 * - Called after RapidAPI returns 50 products
 * - Uses ChatGPT to intelligently score and filter products
 * - Assigns products to lanes (safe/personalized/unique)
 * - Generates personalized "whyThisFits" explanations
 */
export async function filterAndScoreProducts(
  products: NormalizedProduct[],
  recipient: Recipient,
  occasion: Occasion,
  bestsellerAsins?: Set<string>,
  onComplete?: (prompt: string, response: ScoredProduct[], tokensUsed?: number) => void
): Promise<ScoredProduct[]> {
  console.log('[ChatGPT] ========================================');
  console.log('[ChatGPT] filterAndScoreProducts: STARTING');
  console.log('[ChatGPT] Products to filter:', products.length);
  console.log('[ChatGPT] Recipient:', recipient.name);
  console.log('[ChatGPT] Bestsellers in set:', bestsellerAsins?.size || 0);
  console.log('[ChatGPT] ========================================');
  
  if (!OPENAI_API_KEY) {
    console.warn('[ChatGPT] OPENAI_API_KEY not configured, using fallback scoring');
    return products.map(p => ({
      product: p,
      score: 50, // Default score
      lane: 'safe',
      whyThisFits: 'Great gift option.',
    }));
  }

  // Build prompt with bestseller information
  const prompt = buildPrompt(products, recipient, occasion, bestsellerAsins);

  try {
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${OPENAI_API_KEY}`,
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini', // Cost-effective model
        messages: [
          {
            role: 'system',
            content: 'You are a gift recommendation expert. Analyze products and score them based on how well they match the recipient profile. Return JSON only.',
          },
          {
            role: 'user',
            content: prompt,
          },
        ],
        response_format: { type: 'json_object' },
        temperature: 0.7,
        max_tokens: 2000,
      }),
    });

    if (!response.ok) {
      const error = await response.text();
      console.error('ChatGPT API error:', error);
      throw new Error(`ChatGPT API error: ${response.status}`);
    }

    const data = await response.json();
    const content = JSON.parse(data.choices[0].message.content);
    
    console.log('[ChatGPT] Response received:', {
      model: data.model,
      tokens: data.usage?.total_tokens,
      productsReturned: content.products?.length || 0,
    });
    
    const result = parseChatGPTResponse(content, products);
    
    // Call onComplete callback if provided
    if (onComplete) {
      onComplete(prompt, result, data.usage?.total_tokens);
    }
    
    console.log('[ChatGPT] filterAndScoreProducts: COMPLETE');
    console.log('[ChatGPT] ========================================');
    return result;
  } catch (error) {
    console.error('[ChatGPT] ERROR calling ChatGPT:', error);
    console.warn('[ChatGPT] Falling back to simple scoring');
    // Fallback to simple scoring
    const fallbackResult = products.map(p => ({
      product: p,
      score: 50,
      lane: 'safe' as const,
      whyThisFits: 'Great gift option.',
    }));
    
    // Call onComplete callback even for fallback
    if (onComplete) {
      onComplete(`Error occurred, using fallback: ${error}`, fallbackResult);
    }
    
    return fallbackResult;
  }
}

/**
 * Build prompt for ChatGPT
 */
function buildPrompt(
  products: NormalizedProduct[],
  recipient: Recipient,
  occasion: Occasion,
  bestsellerAsins?: Set<string>
): string {
  const productsJson = products.map(p => ({
    asin: p.retailerProductId,
    title: p.title,
    price: `$${(p.price.amountCents / 100).toFixed(2)}`,
    rating: p.rating,
    reviewCount: p.reviewCount,
    brand: p.brand,
    isBestseller: bestsellerAsins?.has(p.retailerProductId) || false,
    popularityIndicator: getPopularityIndicator(p.reviewCount || 0),
  }));

  return `Analyze these ${products.length} products for a gift recommendation:

RECIPIENT PROFILE:
- Name: ${recipient.name}
- Relationship: ${recipient.relationship}
- Age Range: ${recipient.ageRange || 'Not specified'}
- Interests: ${recipient.interests.join(', ') || 'None specified'}
- Vibe Tags: ${recipient.vibeTags.join(', ') || 'None'}
- Budget: $${(recipient.budgetCents / 100).toFixed(2)}
- Occasion: ${occasion}
- Preferences: 
  * Practical vs Sentimental: ${recipient.sliders.practicalSentimental}/100
  * Safe vs Unique: ${recipient.sliders.safeUnique}/100
  * Budget vs Premium: ${recipient.sliders.budgetPremium}/100

PRODUCTS WITH METRICS:
${JSON.stringify(productsJson, null, 2)}

STRICT FILTERING RULES:
- REJECT products that don't match recipient's interests (score 0-20)
- REJECT products inappropriate for relationship (e.g., kids toys for boss)
- REJECT products outside age range (e.g., toddler items for adults)
- REJECT products that are clearly wrong (e.g., Christmas decorations for someone interested in coding)
- Only include products that genuinely fit the recipient profile

SCORING GUIDELINES:
1. Relevance (50% weight): Does it actually match their interests and needs?
   - Strong interest match: 80-100 points
   - Partial match: 40-79 points
   - Weak/no match: 0-39 points (REJECT)
2. Popularity (25% weight): 
   - 10,000+ reviews: +10 points
   - Bestseller status: +5 points
   - But ONLY if relevant (popularity doesn't override relevance)
3. Quality (15% weight): Rating 4.5+ = high quality
4. Price Fit (10% weight): Within 60-120% of budget is ideal

TASK:
1. FIRST: Filter out irrelevant products (score 0-30) - these should NOT be included
2. Score remaining products 0-100 based on guidelines above
3. Assign each product to ONE lane:
   - "safe": High rating (4.5+), high reviews (10k+), bestseller status, broad appeal, RELEVANT
   - "personalized": Strong interest match, good fit for recipient, RELEVANT
   - "unique": Matches vibes, niche appeal, distinctive option, RELEVANT
4. Generate a 1-sentence "whyThisFits" explanation (max 100 chars)
   - Must explain WHY it fits their interests/profile
   - If bestseller or high reviews, mention: "Popular [interest] choice with 15k+ reviews"
   - Be specific: "Perfect for [interest] enthusiasts" not generic "Great gift"

CRITICAL: Only return products that genuinely match the recipient. Better to return fewer high-quality matches than many irrelevant ones.

Return JSON in this format:
{
  "products": [
    {
      "asin": "B0XXX",
      "score": 85,
      "lane": "safe",
      "whyThisFits": "Highly rated bestseller with 15k+ reviews that matches their interests."
    }
  ]
}

Rank products by score (highest first). 
IMPORTANT: Only return products with score 40+ (reject irrelevant ones).
Return top 18 RELEVANT products. If fewer than 18 are relevant, return only those.`;
}

/**
 * Get popularity indicator text for prompt
 */
function getPopularityIndicator(reviewCount: number): string {
  if (reviewCount >= 10000) return 'Very Popular (10k+ reviews)';
  if (reviewCount >= 5000) return 'Popular (5k+ reviews)';
  if (reviewCount >= 1000) return 'Well-reviewed (1k+ reviews)';
  if (reviewCount >= 100) return 'Some reviews';
  return 'Few reviews';
}

/**
 * Parse ChatGPT response and merge with products
 */
function parseChatGPTResponse(
  chatGptData: ChatGPTResponse,
  products: NormalizedProduct[]
): ScoredProduct[] {
  const productMap = new Map(products.map(p => [p.retailerProductId, p]));
  
  return chatGptData.products
    .map(item => {
      const product = productMap.get(item.asin);
      if (!product) return null;
      
      return {
        product: {
          ...product,
          whyThisFits: item.whyThisFits,
        },
        score: item.score,
        lane: item.lane,
        whyThisFits: item.whyThisFits,
      };
    })
    .filter((item): item is ScoredProduct => item !== null)
    .sort((a, b) => b.score - a.score);
}

/**
 * Generate whyThisFits explanation for a single product
 */
export async function generateWhyThisFits(
  product: NormalizedProduct,
  recipient: Recipient
): Promise<string> {
  if (!OPENAI_API_KEY) {
    return product.whyThisFits || 'Great gift that matches their preferences.';
  }

  try {
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${OPENAI_API_KEY}`,
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: [
          {
            role: 'system',
            content: 'You are a gift recommendation expert. Generate a concise 1-sentence explanation (max 100 chars) for why this product fits the recipient.',
          },
          {
            role: 'user',
            content: `Product: ${product.title} ($${(product.price.amountCents / 100).toFixed(2)})
Recipient: ${recipient.name}, ${recipient.relationship}
Interests: ${recipient.interests.join(', ')}
Vibe: ${recipient.vibeTags.join(', ')}

Generate a short explanation why this product fits.`,
          },
        ],
        temperature: 0.7,
        max_tokens: 100,
      }),
    });

    if (!response.ok) {
      throw new Error(`ChatGPT API error: ${response.status}`);
    }

    const data = await response.json();
    return data.choices[0].message.content.trim();
  } catch (error) {
    console.error('Error generating explanation:', error);
    return product.whyThisFits || 'Great gift that matches their preferences.';
  }
}
