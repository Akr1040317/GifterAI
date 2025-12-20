/**
 * RapidAPI Amazon Data Client
 * Wrapper for Real-Time Amazon Data API
 */

import { RAPIDAPI_KEY, RAPIDAPI_HOST, API_CONFIG } from '@/lib/config/api';
import { NormalizedProduct, Availability, ProductDelivery, DeliveryConfidence } from '@/lib/types/product';
import { Recipient, Occasion } from '@/lib/types/onboarding';
import { getCategoryFromInterests } from '@/lib/api/recommendations/queryGenerator';

interface RapidApiProduct {
  asin: string;
  product_title: string;
  product_price: string;
  product_original_price?: string | null;
  currency: string;
  product_star_rating?: string;
  product_num_ratings?: number;
  product_url: string;
  product_photo: string;
  is_prime?: boolean;
  product_availability?: string;
  delivery?: string;
  sales_volume?: string;
}

interface RapidApiSearchResponse {
  status: string;
  data?: {
    products: RapidApiProduct[];
    total_products: number;
  };
  error?: {
    message: string;
    code: number;
  };
}

interface RapidApiProductDetailsResponse {
  status: string;
  data?: {
    asin: string;
    product_title: string;
    product_price: string;
    product_original_price?: string | null;
    currency: string;
    product_star_rating?: string;
    product_num_ratings?: number;
    product_url: string;
    product_photo: string;
    product_photos?: string[];
    is_prime?: boolean;
    product_availability?: string;
    delivery?: string;
    product_details?: {
      Brand?: string;
    };
  };
  error?: {
    message: string;
    code: number;
  };
}

interface RapidApiBestsellerResponse {
  status: string;
  data?: {
    products: RapidApiProduct[];
  };
  error?: {
    message: string;
    code: number;
  };
}

/**
 * Extract price in cents from price string
 * Handles formats like: "$39.88", "$1,299.99", "39.88", "1299.99"
 */
function parsePriceToCents(priceStr: string): number {
  if (!priceStr) {
    console.warn('[RapidAPI] parsePriceToCents: Empty price string');
    return 0;
  }
  
  // Remove currency symbols and whitespace
  const cleaned = priceStr.replace(/[$,\s]/g, '');
  
  // Match decimal number (e.g., "39.88" or "1299.99")
  const match = cleaned.match(/^(\d+\.?\d*)$/);
  if (!match) {
    console.warn('[RapidAPI] parsePriceToCents: Could not parse price:', priceStr);
    return 0;
  }
  
  const priceFloat = parseFloat(match[1]);
  if (isNaN(priceFloat)) {
    console.warn('[RapidAPI] parsePriceToCents: Invalid number:', priceStr);
    return 0;
  }
  
  const cents = Math.round(priceFloat * 100);
  console.log(`[RapidAPI] parsePriceToCents: "${priceStr}" -> $${(cents / 100).toFixed(2)} (${cents} cents)`);
  return cents;
}

/**
 * Parse delivery information from delivery string
 * Also estimates delivery date if not provided
 */
function parseDelivery(
  deliveryStr?: string, 
  isPrime?: boolean,
  userIsPrime?: boolean
): ProductDelivery {
  console.log('[RapidAPI] parseDelivery:', { deliveryStr, isPrime, userIsPrime });
  
  const effectivePrime = isPrime || userIsPrime;
  const now = new Date();
  let estimatedDeliveryDate: string | undefined;
  let shippingMethod: 'standard' | '2-day' | 'next-day' | 'pickup' = 'standard';
  let confidence: DeliveryConfidence = 'medium';
  
  if (!deliveryStr) {
    // Estimate based on Prime status
    if (effectivePrime) {
      // Prime: typically 2-day shipping
      const deliveryDate = new Date(now);
      deliveryDate.setDate(deliveryDate.getDate() + 2);
      estimatedDeliveryDate = deliveryDate.toISOString();
      shippingMethod = '2-day';
      confidence = 'medium';
      console.log('[RapidAPI] parseDelivery: Estimated Prime delivery:', estimatedDeliveryDate);
    } else {
      // Non-Prime: typically 5-7 business days
      const deliveryDate = new Date(now);
      deliveryDate.setDate(deliveryDate.getDate() + 6); // 6 days for standard shipping
      estimatedDeliveryDate = deliveryDate.toISOString();
      shippingMethod = 'standard';
      confidence = 'low';
      console.log('[RapidAPI] parseDelivery: Estimated standard delivery:', estimatedDeliveryDate);
    }
    
    return {
      estimatedDeliveryDate,
      shippingMethod,
      confidence,
    };
  }

  const deliveryLower = deliveryStr.toLowerCase();

  // Parse delivery date - try multiple patterns
  
  // Pattern 1: "Tomorrow, Jun 5" or "Mon, Jun 9"
  const datePattern1 = deliveryStr.match(/(Tomorrow|Today|Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday),?\s+(\w+\s+\d+)/i);
  // Pattern 2: "Jun 9" or "June 9"
  const datePattern2 = deliveryStr.match(/(\w+\s+\d+)/i);
  // Pattern 3: "Tomorrow" or "Today"
  const datePattern3 = deliveryStr.match(/(Tomorrow|Today)/i);
  
  if (datePattern1 || datePattern2 || datePattern3) {
    const dateStr = (datePattern1?.[0] || datePattern2?.[0] || datePattern3?.[0] || '').trim();
    
    if (dateStr.toLowerCase().includes('today')) {
      estimatedDeliveryDate = now.toISOString();
      shippingMethod = 'next-day';
      confidence = 'high';
      console.log('[RapidAPI] parseDelivery: Found "today" ->', estimatedDeliveryDate);
    } else if (dateStr.toLowerCase().includes('tomorrow')) {
      const tomorrow = new Date(now);
      tomorrow.setDate(tomorrow.getDate() + 1);
      estimatedDeliveryDate = tomorrow.toISOString();
      shippingMethod = 'next-day';
      confidence = 'high';
      console.log('[RapidAPI] parseDelivery: Found "tomorrow" ->', estimatedDeliveryDate);
    } else {
      // Try to parse date string (e.g., "Mon, Jun 9" or "June 9")
      // Get current year and month for context
      const currentYear = now.getFullYear();
      const dateWithYear = `${dateStr}, ${currentYear}`;
      const parsed = new Date(dateWithYear);
      
      // If parsing failed, try without year
      if (isNaN(parsed.getTime())) {
        const parsed2 = new Date(dateStr);
        if (!isNaN(parsed2.getTime())) {
          estimatedDeliveryDate = parsed2.toISOString();
          console.log('[RapidAPI] parseDelivery: Parsed date:', dateStr, '->', estimatedDeliveryDate);
        }
      } else {
        estimatedDeliveryDate = parsed.toISOString();
        console.log('[RapidAPI] parseDelivery: Parsed date:', dateStr, '->', estimatedDeliveryDate);
      }
    }
  }

  // If we still don't have a date, estimate based on shipping method
  if (!estimatedDeliveryDate) {
    if (effectivePrime || deliveryLower.includes('prime') || deliveryLower.includes('2-day')) {
      const estDate = new Date(now);
      estDate.setDate(estDate.getDate() + 2);
      estimatedDeliveryDate = estDate.toISOString();
      console.log('[RapidAPI] parseDelivery: Estimated Prime delivery:', estimatedDeliveryDate);
    } else {
      const estDate = new Date(now);
      estDate.setDate(estDate.getDate() + 6);
      estimatedDeliveryDate = estDate.toISOString();
      console.log('[RapidAPI] parseDelivery: Estimated standard delivery:', estimatedDeliveryDate);
    }
  }

  // Determine shipping method
  if (deliveryLower.includes('prime') || deliveryLower.includes('2-day') || effectivePrime) {
    shippingMethod = '2-day';
    confidence = estimatedDeliveryDate ? 'high' : 'medium';
  } else if (deliveryLower.includes('next-day') || deliveryLower.includes('overnight') || deliveryLower.includes('same-day')) {
    shippingMethod = 'next-day';
    confidence = 'high';
  } else if (deliveryLower.includes('pickup')) {
    shippingMethod = 'pickup';
    confidence = 'high';
  } else {
    shippingMethod = 'standard';
    confidence = estimatedDeliveryDate ? 'medium' : 'low';
  }

  const result = {
    estimatedDeliveryDate,
    shippingMethod,
    confidence,
  };
  
  console.log('[RapidAPI] parseDelivery: Result:', result);
  return result;
}

/**
 * Determine availability from product data
 */
function determineAvailability(
  availabilityStr?: string,
  salesVolume?: string
): Availability {
  if (!availabilityStr) return 'in_stock';
  
  const availLower = availabilityStr.toLowerCase();
  if (availLower.includes('out of stock') || availLower.includes('unavailable')) {
    return 'out_of_stock';
  }
  if (availLower.includes('only') && availLower.includes('left')) {
    return 'limited';
  }
  return 'in_stock';
}

/**
 * Convert RapidAPI product to NormalizedProduct
 */
function normalizeProduct(rapidProduct: RapidApiProduct, userIsPrime?: boolean): NormalizedProduct {
  console.log('[RapidAPI] normalizeProduct: Processing', rapidProduct.asin);
  
  const priceCents = parsePriceToCents(rapidProduct.product_price);
  const rating = rapidProduct.product_star_rating 
    ? parseFloat(rapidProduct.product_star_rating) 
    : undefined;
  
  const availability = determineAvailability(
    rapidProduct.product_availability,
    rapidProduct.sales_volume
  );

  const delivery = parseDelivery(rapidProduct.delivery, rapidProduct.is_prime, userIsPrime);

  const product = {
    id: `amazon:${rapidProduct.asin}`,
    retailer: 'amazon' as const,
    retailerProductId: rapidProduct.asin,
    title: rapidProduct.product_title,
    brand: undefined, // Will be filled from product-details if needed
    imageUrl: rapidProduct.product_photo,
    price: {
      amountCents: priceCents,
      currency: rapidProduct.currency as 'USD',
    },
    rating,
    reviewCount: rapidProduct.product_num_ratings,
    availability,
    delivery,
    productUrl: rapidProduct.product_url,
    whyThisFits: '', // Will be filled by ChatGPT
    tags: [],
  };
  
  console.log('[RapidAPI] normalizeProduct: Created product:', {
    id: product.id,
    title: product.title.substring(0, 50),
    price: `$${(product.price.amountCents / 100).toFixed(2)}`,
    delivery: product.delivery?.estimatedDeliveryDate,
  });
  
  return product;
}

/**
 * Map recipient preferences to RapidAPI search parameters
 * Uses smart query generation when available
 */
export async function buildSearchParams(
  recipient: Recipient,
  occasion: Occasion,
  userIsPrime?: boolean,
  smartQuery?: string
): Promise<Record<string, string | number | boolean>> {
  console.log('[RapidAPI] buildSearchParams:', { 
    recipient: recipient.name, 
    occasion, 
    budget: recipient.budgetCents,
    userIsPrime,
    smartQuery 
  });
  const params: Record<string, string | number | boolean> = {
    country: 'US',
    page: 1,
  };

  // Budget range (allow 20% flexibility)
  const minPrice = Math.floor(recipient.budgetCents * 0.6 / 100);
  const maxPrice = Math.ceil(recipient.budgetCents * 1.2 / 100);
  params.min_price = minPrice;
  params.max_price = maxPrice;

  // Use smart query if provided, otherwise fallback to simple query
  if (smartQuery) {
    params.query = smartQuery;
    // Try to infer category from query
    const category = inferCategoryFromQuery(smartQuery, recipient.interests);
    if (category) {
      params.category_id = category;
    }
  } else {
    // Fallback: Build simple query from interests
    const queryParts: string[] = [];
    
    // Add top 2 interests (more specific)
    if (recipient.interests.length > 0) {
      queryParts.push(recipient.interests[0]);
      if (recipient.interests.length > 1 && recipient.interests[1].length > 3) {
        queryParts.push(recipient.interests[1]);
      }
    }
    
    // Only add occasion if it's not Christmas (too generic)
    if (occasion !== 'christmas' && occasion !== 'just_because') {
      const occasionKeywords: Record<Occasion, string[]> = {
        birthday: ['birthday'],
        anniversary: ['anniversary'],
        valentines: ['valentine'],
        mothers_day: [],
        fathers_day: [],
        graduation: ['graduation'],
        wedding: ['wedding'],
        baby_shower: ['baby'],
        housewarming: ['housewarming'],
        thank_you: [],
        christmas: [],
        just_because: [],
        other: [],
      };
      
      if (occasionKeywords[occasion]?.length > 0) {
        queryParts.push(...occasionKeywords[occasion]);
      }
    }
    
    if (queryParts.length > 0) {
      params.query = queryParts.join(' ');
    }
    
    // Category mapping based on interests, not just relationship
    const category = getCategoryFromInterests(recipient.interests);
    params.category_id = category;
  }

  // Sort by relevance or reviews based on preferences
  if (recipient.sliders.safeUnique < 50) {
    params.sort_by = 'REVIEWS'; // Safe = high reviews
  } else {
    params.sort_by = 'RELEVANCE'; // Unique = relevance
  }

  // Filter for high ratings if safe preference
  if (recipient.sliders.safeUnique < 40) {
    params.four_stars_and_up = true;
  }

  // Prime filter if delivery speed matters or user is Prime
  if (userIsPrime) {
    params.is_prime = true; // User is Prime, prefer Prime products
    console.log('[RapidAPI] buildSearchParams: Filtering for Prime products (user is Prime)');
  } else if (recipient.needByDate) {
    const needBy = new Date(recipient.needByDate);
    const daysUntil = Math.ceil((needBy.getTime() - Date.now()) / (1000 * 60 * 60 * 24));
    if (daysUntil < 7) {
      params.is_prime = true; // Need fast delivery
      console.log('[RapidAPI] buildSearchParams: Filtering for Prime products (urgent delivery needed)');
    }
  }

  console.log('[RapidAPI] buildSearchParams: Final params:', params);
  return params;
}

/**
 * Infer category from search query and interests
 */
function inferCategoryFromQuery(query: string, interests: string[]): string | undefined {
  const queryLower = query.toLowerCase();
  
  // Check interests first
  const categoryFromInterests = getCategoryFromInterests(interests);
  if (categoryFromInterests !== 'toys-and-games') {
    return categoryFromInterests;
  }
  
  // Infer from query keywords
  if (queryLower.includes('golf') || queryLower.includes('sport')) return 'sporting-goods';
  if (queryLower.includes('cook') || queryLower.includes('kitchen')) return 'kitchen';
  if (queryLower.includes('tech') || queryLower.includes('gadget') || queryLower.includes('electronic')) return 'electronics';
  if (queryLower.includes('book') || queryLower.includes('read')) return 'books';
  if (queryLower.includes('fashion') || queryLower.includes('clothing')) return 'fashion';
  if (queryLower.includes('tool') || queryLower.includes('woodwork')) return 'tools';
  if (queryLower.includes('home') || queryLower.includes('decor')) return 'home';
  
  return undefined; // Let API decide
}

/**
 * Search for products using RapidAPI
 * 
 * WHEN THIS IS CALLED:
 * - Called when user clicks "Get Recommendations"
 * - Searches Amazon for products matching recipient preferences
 * - Returns 50 products that will be filtered by ChatGPT
 */
export async function searchProducts(
  recipient: Recipient,
  occasion: Occasion,
  limit: number = 50,
  userIsPrime?: boolean,
  searchQuery?: string
): Promise<NormalizedProduct[]> {
  console.log('[RapidAPI] ========================================');
  console.log('[RapidAPI] searchProducts: STARTING');
  console.log('[RapidAPI] Recipient:', recipient.name);
  console.log('[RapidAPI] Occasion:', occasion);
  console.log('[RapidAPI] Budget:', `$${(recipient.budgetCents / 100).toFixed(2)}`);
  console.log('[RapidAPI] User is Prime:', userIsPrime);
  console.log('[RapidAPI] Search Query:', searchQuery || 'auto-generated');
  console.log('[RapidAPI] ========================================');
  
  if (!RAPIDAPI_KEY) {
    console.error('[RapidAPI] ERROR: RAPIDAPI_KEY not configured');
    throw new Error('RAPIDAPI_KEY not configured');
  }

  const params = await buildSearchParams(recipient, occasion, userIsPrime, searchQuery);
  const url = `https://${RAPIDAPI_HOST}/search`;

  let allProducts: NormalizedProduct[] = [];
  let page = 1;
  const maxPages = Math.ceil(limit / 20); // API returns ~20 per page

  while (allProducts.length < limit && page <= maxPages) {
    try {
      const response = await fetch(`${url}?${new URLSearchParams({
        ...params,
        page: page.toString(),
        limit: '20',
      } as Record<string, string>)}`, {
        method: 'GET',
        headers: {
          'X-RapidAPI-Key': RAPIDAPI_KEY,
          'X-RapidAPI-Host': RAPIDAPI_HOST,
        },
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`RapidAPI error: ${response.status} - ${errorText}`);
      }

      const data: RapidApiSearchResponse = await response.json();

      if (data.status !== 'OK' || !data.data) {
        console.error('[RapidAPI] API Error:', data.error);
        throw new Error(data.error?.message || 'Unknown API error');
      }

      console.log(`[RapidAPI] Page ${page}: Found ${data.data.products.length} products`);
      console.log(`[RapidAPI] Total products available: ${data.data.total_products}`);
      
      const products = data.data.products.map(p => normalizeProduct(p, userIsPrime));
      allProducts.push(...products);
      
      console.log(`[RapidAPI] Total products collected so far: ${allProducts.length}`);

      // Rate limiting
      await new Promise(resolve => setTimeout(resolve, 500));

      page++;
    } catch (error) {
      console.error(`Error fetching page ${page}:`, error);
      // If first page fails, throw error. Otherwise, return what we have.
      if (page === 1) {
        throw error;
      }
      break;
    }
  }

  const finalProducts = allProducts.slice(0, limit);
  console.log('[RapidAPI] ========================================');
  console.log(`[RapidAPI] searchProducts: COMPLETE - Returning ${finalProducts.length} products`);
  console.log('[RapidAPI] ========================================');
  return finalProducts;
}

/**
 * Get detailed product information by ASIN
 * 
 * WHEN THIS IS CALLED:
 * - Called when user clicks "Add to Cart" (verification)
 * - Gets latest price, availability, and delivery info
 * - Ensures data is accurate before adding to cart
 */
export async function getProductDetails(
  asin: string,
  userIsPrime?: boolean
): Promise<NormalizedProduct | null> {
  console.log('[RapidAPI] ========================================');
  console.log('[RapidAPI] getProductDetails: Verifying product', asin);
  console.log('[RapidAPI] User is Prime:', userIsPrime);
  console.log('[RapidAPI] ========================================');
  
  if (!RAPIDAPI_KEY) {
    console.error('[RapidAPI] ERROR: RAPIDAPI_KEY not configured');
    throw new Error('RAPIDAPI_KEY not configured');
  }

  const url = `https://${RAPIDAPI_HOST}/product-details`;

  try {
    const response = await fetch(`${url}?asin=${asin}&country=US`, {
      method: 'GET',
      headers: {
        'X-RapidAPI-Key': RAPIDAPI_KEY,
        'X-RapidAPI-Host': RAPIDAPI_HOST,
      },
    });

    if (!response.ok) {
      throw new Error(`RapidAPI error: ${response.status}`);
    }

    const data: RapidApiProductDetailsResponse = await response.json();

    if (data.status !== 'OK' || !data.data) {
      return null;
    }

    const productData = data.data;
    const priceCents = parsePriceToCents(productData.product_price);
    
    console.log('[RapidAPI] Product details retrieved:', {
      asin: productData.asin,
      title: productData.product_title.substring(0, 50),
      price: productData.product_price,
      parsedPrice: `$${(priceCents / 100).toFixed(2)}`,
      isPrime: productData.is_prime,
      delivery: productData.delivery,
    });
    
    const normalized: NormalizedProduct = {
      id: `amazon:${productData.asin}`,
      retailer: 'amazon',
      retailerProductId: productData.asin,
      title: productData.product_title,
      brand: productData.product_details?.Brand,
      imageUrl: productData.product_photos?.[0] || productData.product_photo,
      price: {
        amountCents: priceCents,
        currency: productData.currency as 'USD',
      },
      rating: productData.product_star_rating 
        ? parseFloat(productData.product_star_rating) 
        : undefined,
      reviewCount: productData.product_num_ratings,
      availability: determineAvailability(productData.product_availability),
      delivery: parseDelivery(productData.delivery, productData.is_prime, userIsPrime),
      productUrl: productData.product_url,
      whyThisFits: '',
      tags: [],
    };

    console.log('[RapidAPI] getProductDetails: Verification complete');
    console.log('[RapidAPI] ========================================');
    return normalized;
  } catch (error) {
    console.error('[RapidAPI] Error fetching product details:', error);
    return null;
  }
}

/**
 * Get bestsellers from a specific Amazon category
 * 
 * WHEN THIS IS CALLED:
 * - Called to fetch proven popular products from Amazon bestseller lists
 * - Used to supplement regular search results with high-quality, popular items
 * - Categories: toys-and-games, automotive, sporting-goods, lawn-garden, fashion, books, etc.
 */
export async function getBestsellersByCategory(
  category: string,
  limit: number = 50,
  minPriceCents?: number,
  maxPriceCents?: number,
  userIsPrime?: boolean
): Promise<NormalizedProduct[]> {
  console.log('[RapidAPI] ========================================');
  console.log('[RapidAPI] getBestsellersByCategory: STARTING');
  console.log('[RapidAPI] Category:', category);
  console.log('[RapidAPI] Limit:', limit);
  console.log('[RapidAPI] Price range:', minPriceCents ? `$${(minPriceCents / 100).toFixed(2)}` : 'none', '-', maxPriceCents ? `$${(maxPriceCents / 100).toFixed(2)}` : 'none');
  console.log('[RapidAPI] ========================================');
  
  if (!RAPIDAPI_KEY) {
    console.error('[RapidAPI] ERROR: RAPIDAPI_KEY not configured');
    throw new Error('RAPIDAPI_KEY not configured');
  }

  const url = `https://${RAPIDAPI_HOST}/best-sellers`;
  const params: Record<string, string> = {
    country: 'US',
    category_id: category,
    limit: limit.toString(),
  };

  try {
    const response = await fetch(`${url}?${new URLSearchParams(params)}`, {
      method: 'GET',
      headers: {
        'X-RapidAPI-Key': RAPIDAPI_KEY,
        'X-RapidAPI-Host': RAPIDAPI_HOST,
      },
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('[RapidAPI] Bestseller API error:', response.status, errorText);
      throw new Error(`Bestseller API error: ${response.status}`);
    }

    const data: RapidApiBestsellerResponse = await response.json();

    if (data.status !== 'OK' || !data.data) {
      console.error('[RapidAPI] Bestseller API Error:', data.error);
      throw new Error(data.error?.message || 'Unknown API error');
    }

    console.log(`[RapidAPI] Bestsellers fetched: ${data.data.products.length} products`);

    // Normalize and filter products
    let products = data.data.products.map(p => normalizeProduct(p, userIsPrime));

    // Filter by price if specified
    if (minPriceCents !== undefined) {
      products = products.filter(p => p.price.amountCents >= minPriceCents);
    }
    if (maxPriceCents !== undefined) {
      products = products.filter(p => p.price.amountCents <= maxPriceCents);
    }

    // Sort by review count (highest first) to prioritize proven popular products
    products.sort((a, b) => {
      const aReviews = a.reviewCount || 0;
      const bReviews = b.reviewCount || 0;
      return bReviews - aReviews;
    });

    console.log(`[RapidAPI] Bestsellers after filtering: ${products.length} products`);
    console.log('[RapidAPI] ========================================');
    console.log('[RapidAPI] getBestsellersByCategory: COMPLETE');
    console.log('[RapidAPI] ========================================');

    return products;
  } catch (error) {
    console.error('[RapidAPI] ERROR fetching bestsellers:', error);
    throw error;
  }
}

/**
 * Map recipient profile to relevant Amazon bestseller categories
 * Uses interests primarily, not just relationship
 */
export function getBestsellerCategoriesForRecipient(recipient: Recipient): string[] {
  const categories: string[] = [];

  // Map interests to categories (prioritize interests over relationship)
  const interestMap: Record<string, string> = {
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
    'yoga': 'sporting-goods',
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
    'clothing': 'fashion',
  };

  // First, map interests to categories
  recipient.interests.forEach(interest => {
    const lowerInterest = interest.toLowerCase();
    for (const [key, category] of Object.entries(interestMap)) {
      if (lowerInterest.includes(key) && !categories.includes(category)) {
        categories.push(category);
      }
    }
  });

  // If no categories from interests, use relationship as fallback
  if (categories.length === 0) {
    const relationshipMap: Record<string, string[]> = {
      child: ['toys-and-games', 'books'],
      parent: ['home', 'fashion'],
      grandparent: ['home', 'books'],
      spouse: ['fashion'],
      partner: ['fashion'],
      friend: ['sporting-goods', 'fashion'],
      coworker: ['books', 'fashion'],
      boss: ['books', 'fashion'], // Professional gifts
    };

    if (recipient.relationship && relationshipMap[recipient.relationship]) {
      categories.push(...relationshipMap[recipient.relationship]);
    }
  }

  // Return top 2 categories to avoid too many API calls and keep it focused
  return categories.slice(0, 2).length > 0 ? categories.slice(0, 2) : ['toys-and-games'];
}

/**
 * Get bestsellers for a recipient profile
 * Combines multiple relevant categories
 */
export async function getBestsellersForRecipient(
  recipient: Recipient,
  limit: number = 30,
  userIsPrime?: boolean
): Promise<NormalizedProduct[]> {
  const categories = getBestsellerCategoriesForRecipient(recipient);
  const minPrice = Math.floor(recipient.budgetCents * 0.5 / 100);
  const maxPrice = Math.ceil(recipient.budgetCents * 1.2 / 100);

  console.log('[RapidAPI] Fetching bestsellers for recipient:', {
    name: recipient.name,
    categories,
    budget: `$${(recipient.budgetCents / 100).toFixed(2)}`,
  });

  const allProducts: NormalizedProduct[] = [];
  const seenAsins = new Set<string>();

  // Fetch from each category
  for (const category of categories) {
    try {
      const products = await getBestsellersByCategory(
        category,
        Math.ceil(limit / categories.length),
        minPrice * 100,
        maxPrice * 100,
        userIsPrime
      );

      // Filter products to match recipient interests before adding
      const { isProductRelevant } = await import('@/lib/api/recommendations/queryGenerator');
      const relevantProducts = products.filter(p => isProductRelevant(p, recipient));

      console.log(`[RapidAPI] Category ${category}: ${products.length} products, ${relevantProducts.length} relevant`);

      // Deduplicate by ASIN
      for (const product of relevantProducts) {
        if (!seenAsins.has(product.retailerProductId)) {
          seenAsins.add(product.retailerProductId);
          allProducts.push(product);
        }
      }
    } catch (error) {
      console.error(`[RapidAPI] Error fetching bestsellers for category ${category}:`, error);
      // Continue with other categories
    }
  }

  // Sort by review count (highest first)
  allProducts.sort((a, b) => {
    const aReviews = a.reviewCount || 0;
    const bReviews = b.reviewCount || 0;
    return bReviews - aReviews;
  });

  console.log(`[RapidAPI] Total bestsellers for recipient: ${allProducts.length} products`);
  return allProducts.slice(0, limit);
}
