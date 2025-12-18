import { NextRequest, NextResponse } from 'next/server';
import { Recipient, Occasion } from '@/lib/types/onboarding';
import { NormalizedProduct, RecommendationsByRecipient, LanedRecommendations } from '@/lib/types/product';
import { BestBuyAdapter } from '@/lib/adapters/bestbuy';
import { amazonAdapter, walmartAdapter, targetAdapter, dicksAdapter } from '@/lib/adapters/mock';
import { buildSearchQueries, scoreProduct, assignToLanes, RetailerAdapter } from '@/lib/adapters/interface';

// Initialize adapters
const adapters: RetailerAdapter[] = [
  new BestBuyAdapter(),
  amazonAdapter,
  walmartAdapter,
  targetAdapter,
  dicksAdapter,
];

interface GenerateRequest {
  recipients: Recipient[];
  occasion?: Occasion;
}

export async function POST(request: NextRequest) {
  try {
    const body: GenerateRequest = await request.json();
    const { recipients, occasion } = body;

    if (!recipients || recipients.length === 0) {
      return NextResponse.json(
        { error: 'At least one recipient is required' },
        { status: 400 }
      );
    }

    // Generate recommendations for each recipient
    const recommendations: RecommendationsByRecipient = {};

    for (const recipient of recipients) {
      const recipientRecs = await generateForRecipient(recipient, occasion || 'just_because');
      recommendations[recipient.id] = recipientRecs;
    }

    return NextResponse.json({ recommendations });
  } catch (error) {
    console.error('Error generating recommendations:', error);
    return NextResponse.json(
      { error: 'Failed to generate recommendations' },
      { status: 500 }
    );
  }
}

async function generateForRecipient(
  recipient: Recipient,
  occasion: Occasion
): Promise<LanedRecommendations> {
  // Build search queries based on recipient profile
  const queries = buildSearchQueries(
    recipient.interests,
    recipient.vibeTags,
    recipient.relationship,
    occasion
  );

  // Collect products from all adapters
  const allProducts: NormalizedProduct[] = [];
  const seenIds = new Set<string>();

  // Query each adapter with each search query (in parallel for speed)
  const queryPromises = queries.flatMap((searchQuery) =>
    adapters.map(async (adapter) => {
      try {
        const products = await adapter.searchProducts(searchQuery.query, {
          maxPriceCents: recipient.budgetCents * 1.2, // Allow slightly over budget
          minPriceCents: Math.max(1000, recipient.budgetCents * 0.2), // At least 20% of budget
        });
        return products;
      } catch (error) {
        console.error(`Error querying ${adapter.retailer}:`, error);
        return [];
      }
    })
  );

  const results = await Promise.all(queryPromises);

  // Deduplicate and collect products
  results.flat().forEach((product) => {
    if (!seenIds.has(product.id)) {
      seenIds.add(product.id);
      allProducts.push(product);
    }
  });

  // Score products
  const scoredProducts = allProducts.map((product) => ({
    product,
    score: scoreProduct(
      product,
      recipient.interests,
      recipient.budgetCents,
      recipient.needByDate,
      recipient.sliders
    ),
  }));

  // Sort by score and take top products
  scoredProducts.sort((a, b) => b.score - a.score);
  const topProducts = scoredProducts.slice(0, 20);

  // Add AI explanations
  const productsWithExplanations = topProducts.map(({ product, score }) => ({
    product: {
      ...product,
      whyThisFits: generateExplanation(product, recipient, score),
    },
    score,
  }));

  // Assign to lanes
  const lanes = assignToLanes(productsWithExplanations, recipient.sliders);

  return {
    recipientId: recipient.id,
    generatedAt: new Date().toISOString(),
    items: productsWithExplanations.map((p) => p.product),
    lanes,
  };
}

function generateExplanation(
  product: NormalizedProduct,
  recipient: Recipient,
  score: number
): string {
  const reasons: string[] = [];

  // Check for interest matches
  const matchedInterests = recipient.interests.filter((interest) =>
    product.title.toLowerCase().includes(interest.toLowerCase()) ||
    product.tags?.some((tag) => tag.toLowerCase().includes(interest.toLowerCase()))
  );

  if (matchedInterests.length > 0) {
    reasons.push(`matches their interest in ${matchedInterests[0]}`);
  }

  // Check rating
  if (product.rating && product.rating >= 4.5) {
    reasons.push('highly rated');
  }

  // Check reviews
  if (product.reviewCount && product.reviewCount >= 1000) {
    reasons.push('popular choice');
  }

  // Check price
  const priceRatio = product.price.amountCents / recipient.budgetCents;
  if (priceRatio >= 0.8 && priceRatio <= 1.0) {
    reasons.push('great value for budget');
  } else if (priceRatio < 0.5) {
    reasons.push('budget-friendly option');
  }

  // Check delivery
  if (product.delivery?.estimatedDeliveryDate && recipient.needByDate) {
    const deliveryDate = new Date(product.delivery.estimatedDeliveryDate);
    const needBy = new Date(recipient.needByDate);
    if (deliveryDate <= needBy) {
      reasons.push('arrives in time');
    }
  }

  // Check vibe matches
  const vibeMatches: Record<string, string[]> = {
    tech_savvy: ['tech', 'gadget', 'smart', 'electronic'],
    outdoorsy: ['outdoor', 'adventure', 'camping'],
    foodie: ['kitchen', 'cooking', 'food', 'gourmet'],
    bookworm: ['book', 'reading', 'kindle'],
    gamer: ['gaming', 'game', 'console'],
    sporty: ['fitness', 'sports', 'athletic'],
    cozy: ['cozy', 'comfort', 'warm', 'blanket'],
  };

  recipient.vibeTags.forEach((vibe) => {
    const keywords = vibeMatches[vibe];
    if (keywords) {
      const hasMatch = product.tags?.some((tag) =>
        keywords.some((kw) => tag.toLowerCase().includes(kw))
      );
      if (hasMatch) {
        reasons.push(`fits their ${vibe.replace('_', ' ')} vibe`);
      }
    }
  });

  // Build explanation
  if (reasons.length === 0) {
    return product.whyThisFits || `Great ${product.brand || ''} gift from ${product.retailer}.`;
  }

  const uniqueReasons = [...new Set(reasons)].slice(0, 2);
  return uniqueReasons.join(' • ') + '.';
}

