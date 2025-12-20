/**
 * Smart Search Query Generator
 * Uses ChatGPT to generate intelligent search queries based on recipient profile
 */

import { OPENAI_API_KEY } from '@/lib/config/api';
import { Recipient, Occasion } from '@/lib/types/onboarding';

export interface GeneratedSearchQuery {
  query: string;
  category?: string;
  reasoning: string;
}

/**
 * Generate smart search queries using ChatGPT
 * Analyzes the full recipient profile to create relevant search terms
 */
export async function generateSearchQueries(
  recipient: Recipient,
  occasion: Occasion,
  onComplete?: (prompt: string, response: GeneratedSearchQuery[], tokensUsed?: number) => void
): Promise<GeneratedSearchQuery[]> {
  console.log('[QueryGenerator] Generating smart search queries for:', recipient.name);
  
  if (!OPENAI_API_KEY) {
    console.warn('[QueryGenerator] OpenAI not available, using fallback queries');
    const fallbackQueries = generateFallbackQueries(recipient, occasion);
    if (onComplete) {
      onComplete('Fallback query generation (no OpenAI key)', fallbackQueries);
    }
    return fallbackQueries;
  }

  const prompt = `You are a gift search expert. Generate 3-5 Amazon search queries for finding the perfect gift.

RECIPIENT PROFILE:
- Name: ${recipient.name}
- Relationship: ${recipient.relationship}
- Age Range: ${recipient.ageRange || 'Not specified'}
- Interests: ${recipient.interests.join(', ') || 'None'}
- Vibe Tags: ${recipient.vibeTags.join(', ') || 'None'}
- Budget: $${(recipient.budgetCents / 100).toFixed(2)}
- Occasion: ${occasion}
- Preferences:
  * Practical vs Sentimental: ${recipient.sliders.practicalSentimental}/100
  * Safe vs Unique: ${recipient.sliders.safeUnique}/100
  * Budget vs Premium: ${recipient.sliders.budgetPremium}/100

GUIDELINES:
1. Create search queries that combine interests, relationship context, and occasion
2. Avoid generic terms like "gift" unless necessary
3. Think about what someone with these interests would actually want
4. Consider the relationship (e.g., boss gifts should be professional, not toys)
5. Match the occasion appropriately
6. Consider age range (don't suggest kids toys for adults)

EXAMPLES:
- For "Mom" interested in "Photography, Yoga, Cooking" → "professional camera accessories", "yoga mat premium", "cookbook bestseller"
- For "Boss" interested in "Coding, Golf, Woodworking" → "golf accessories premium", "woodworking tools professional", "tech gadgets office"
- For "Friend" interested in "Board Games" → "strategy board games", "party board games adults"

Return JSON array:
{
  "queries": [
    {
      "query": "professional camera accessories",
      "category": "electronics",
      "reasoning": "Matches photography interest for professional use"
    }
  ]
}

Generate 3-5 diverse queries.`;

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
            content: 'You are a gift search expert. Generate relevant Amazon search queries. Return JSON only.',
          },
          {
            role: 'user',
            content: prompt,
          },
        ],
        response_format: { type: 'json_object' },
        temperature: 0.7,
        max_tokens: 500,
      }),
    });

    if (!response.ok) {
      throw new Error(`OpenAI API error: ${response.status}`);
    }

    const data = await response.json();
    const content = JSON.parse(data.choices[0].message.content);
    
    const queries: GeneratedSearchQuery[] = content.queries || [];
    console.log('[QueryGenerator] Generated queries:', queries);
    
    // Call onComplete callback if provided
    if (onComplete) {
      onComplete(prompt, queries, data.usage?.total_tokens);
    }
    
    return queries.length > 0 ? queries : generateFallbackQueries(recipient, occasion);
  } catch (error) {
    console.error('[QueryGenerator] Error generating queries:', error);
    const fallbackQueries = generateFallbackQueries(recipient, occasion);
    if (onComplete) {
      onComplete(`Error occurred, using fallback: ${error}`, fallbackQueries);
    }
    return fallbackQueries;
  }
}

/**
 * Fallback query generation when ChatGPT is unavailable
 */
function generateFallbackQueries(
  recipient: Recipient,
  occasion: Occasion
): GeneratedSearchQuery[] {
  const queries: GeneratedSearchQuery[] = [];
  
  // Generate queries from interests
  recipient.interests.forEach(interest => {
    queries.push({
      query: interest,
      reasoning: `Based on interest: ${interest}`,
    });
  });
  
  // Add relationship-appropriate queries
  if (recipient.relationship === 'boss' || recipient.relationship === 'coworker') {
    queries.push({
      query: 'professional gift',
      reasoning: 'Professional relationship appropriate gift',
    });
  }
  
  return queries.slice(0, 5);
}

/**
 * Map interests to Amazon categories intelligently
 */
export function getCategoryFromInterests(interests: string[]): string {
  const interestToCategory: Record<string, string> = {
    // Tech & Electronics
    'coding': 'electronics',
    'programming': 'electronics',
    'tech': 'electronics',
    'gadgets': 'electronics',
    'electronics': 'electronics',
    
    // Sports & Outdoors
    'golf': 'sporting-goods',
    'sports': 'sporting-goods',
    'fitness': 'sporting-goods',
    'outdoor': 'sporting-goods',
    'hiking': 'sporting-goods',
    'camping': 'sporting-goods',
    
    // Hobbies & Crafts
    'woodworking': 'tools',
    'crafting': 'arts-crafts',
    'drawing': 'arts-crafts',
    'art': 'arts-crafts',
    'photography': 'electronics',
    
    // Home & Kitchen
    'cooking': 'kitchen',
    'baking': 'kitchen',
    'home': 'home',
    'gardening': 'lawn-garden',
    
    // Entertainment
    'board games': 'toys-and-games',
    'gaming': 'electronics',
    'books': 'books',
    'reading': 'books',
    
    // Fashion & Beauty
    'fashion': 'fashion',
    'yoga': 'sporting-goods',
  };
  
  // Find first matching category
  for (const interest of interests) {
    const lowerInterest = interest.toLowerCase();
    for (const [key, category] of Object.entries(interestToCategory)) {
      if (lowerInterest.includes(key)) {
        return category;
      }
    }
  }
  
  // Default based on relationship
  return 'toys-and-games';
}

/**
 * Determine if a product is relevant to recipient before including
 */
export function isProductRelevant(
  product: { title: string; retailerProductId: string },
  recipient: Recipient
): boolean {
  const titleLower = product.title.toLowerCase();
  const interestsLower = recipient.interests.map(i => i.toLowerCase());
  
  // Check if product title contains any interest keywords
  const hasInterestMatch = interestsLower.some(interest => {
    // Split interest into words and check if at least one word matches
    const interestWords = interest.split(/\s+/);
    return interestWords.some(word => {
      if (word.length < 3) return false; // Skip very short words
      return titleLower.includes(word);
    });
  });
  
  // Filter out obvious mismatches based on age range
  const ageInappropriate = recipient.ageRange && (
    // For adults (18+), filter out kids/toddler/children/baby items
    (['18_24', '25_34', '35_44', '45_54', '55_64', '65_plus'].includes(recipient.ageRange) && (
      titleLower.includes('kids') || 
      titleLower.includes('toddler') || 
      titleLower.includes('children') ||
      titleLower.includes('baby')
    )) ||
    // For seniors (55+), filter out teen/youth items
    (['55_64', '65_plus'].includes(recipient.ageRange) && (
      titleLower.includes('teen') ||
      titleLower.includes('youth')
    )) ||
    // For kids (under 12), filter out adult-specific items
    (recipient.ageRange === 'under_12' && (
      titleLower.includes('adult') ||
      titleLower.includes('professional') ||
      titleLower.includes('executive')
    ))
  );
  
  // Filter out relationship-inappropriate items
  const relationshipInappropriate = 
    (recipient.relationship === 'boss' || recipient.relationship === 'coworker') &&
    (titleLower.includes('toy') || 
     titleLower.includes('kids') ||
     titleLower.includes('children') ||
     titleLower.includes('baby'));
  
  return hasInterestMatch && !ageInappropriate && !relationshipInappropriate;
}
