/**
 * Best Buy API Adapter
 * 
 * Documentation: https://developer.bestbuy.com/documentation
 * 
 * API Compliance Notes (per Best Buy API Terms of Service):
 * - Must display Best Buy logo where API content appears
 * - Must attribute content as from Best Buy  
 * - Cannot cache content for more than 72 hours
 * - Must include Best Buy as commerce option
 * - Direct links to BestBuy.com must be preserved
 */

import { NormalizedProduct, ProductFilters } from '@/lib/types/product';

// Best Buy API configuration
const BEST_BUY_API_KEY = process.env.BEST_BUY_API_KEY || '';
const BEST_BUY_API_BASE = 'https://api.bestbuy.com/v1';

// Rate limits per Best Buy ToS:
// - 50,000 calls per day
// - 5 calls per second
let lastCallTime = 0;
const MIN_CALL_INTERVAL = 200; // 5 calls per second = 200ms between calls

interface BestBuyProduct {
  sku: number;
  name: string;
  regularPrice: number;
  salePrice: number;
  onSale: boolean;
  customerReviewAverage: number | null;
  customerReviewCount: number | null;
  manufacturer: string | null;
  image: string;
  thumbnailImage: string;
  largeFrontImage: string;
  url: string;
  addToCartUrl: string;
  inStoreAvailability: boolean;
  onlineAvailability: boolean;
  shippingCost: number;
  freeShipping: boolean;
  shortDescription: string;
  longDescription: string;
  categoryPath: Array<{ id: string; name: string }>;
}

interface BestBuySearchResponse {
  from: number;
  to: number;
  total: number;
  currentPage: number;
  totalPages: number;
  products: BestBuyProduct[];
}

/**
 * Rate limiter to comply with Best Buy's 5 calls/second limit
 */
async function rateLimitedFetch(url: string): Promise<Response> {
  const now = Date.now();
  const timeSinceLastCall = now - lastCallTime;
  
  if (timeSinceLastCall < MIN_CALL_INTERVAL) {
    await new Promise(resolve => setTimeout(resolve, MIN_CALL_INTERVAL - timeSinceLastCall));
  }
  
  lastCallTime = Date.now();
  return fetch(url);
}

/**
 * Convert Best Buy product to normalized format
 */
function normalizeBestBuyProduct(product: BestBuyProduct): NormalizedProduct {
  const availability = product.onlineAvailability 
    ? 'in_stock' 
    : product.inStoreAvailability 
      ? 'limited' 
      : 'out_of_stock';

  // Calculate estimated delivery (Best Buy typically ships in 3-5 business days)
  const estimatedDelivery = new Date();
  estimatedDelivery.setDate(estimatedDelivery.getDate() + (product.freeShipping ? 5 : 7));

  return {
    id: `bestbuy:${product.sku}`,
    retailer: 'bestbuy',
    retailerProductId: String(product.sku),
    title: product.name,
    brand: product.manufacturer || undefined,
    imageUrl: product.largeFrontImage || product.image || product.thumbnailImage,
    price: {
      amountCents: Math.round((product.salePrice || product.regularPrice) * 100),
      currency: 'USD',
    },
    rating: product.customerReviewAverage || undefined,
    reviewCount: product.customerReviewCount || undefined,
    availability,
    delivery: {
      estimatedDeliveryDate: estimatedDelivery.toISOString(),
      shippingMethod: 'standard',
      confidence: 'medium',
    },
    productUrl: product.url,
    whyThisFits: '', // Will be filled by AI recommendation logic
    tags: product.categoryPath?.map(c => c.name.toLowerCase()) || [],
  };
}

/**
 * Build search query for Best Buy API
 * Uses the "in" operator for efficient batch searches
 */
function buildSearchQuery(keywords: string[], filters?: ProductFilters): string {
  const conditions: string[] = [];
  
  // Keyword search
  if (keywords.length > 0) {
    const searchTerms = keywords.join(' ').replace(/[()&|]/g, '');
    conditions.push(`(search=${encodeURIComponent(searchTerms)})`);
  }
  
  // Price filters
  if (filters?.maxPriceCents) {
    conditions.push(`(salePrice<=${filters.maxPriceCents / 100})`);
  }
  if (filters?.minPriceCents) {
    conditions.push(`(salePrice>=${filters.minPriceCents / 100})`);
  }
  
  // Only in-stock items
  conditions.push('(onlineAvailability=true|inStoreAvailability=true)');
  
  return conditions.join('&');
}

/**
 * Search Best Buy products
 */
export async function searchBestBuyProducts(
  keywords: string[],
  filters?: ProductFilters,
  limit: number = 20
): Promise<NormalizedProduct[]> {
  if (!BEST_BUY_API_KEY) {
    console.warn('Best Buy API key not configured');
    return [];
  }

  try {
    const query = buildSearchQuery(keywords, filters);
    const url = `${BEST_BUY_API_BASE}/products${query}?apiKey=${BEST_BUY_API_KEY}&format=json&show=sku,name,regularPrice,salePrice,onSale,customerReviewAverage,customerReviewCount,manufacturer,image,thumbnailImage,largeFrontImage,url,addToCartUrl,inStoreAvailability,onlineAvailability,shippingCost,freeShipping,shortDescription,categoryPath&pageSize=${limit}`;
    
    const response = await rateLimitedFetch(url);
    
    if (!response.ok) {
      if (response.status === 403) {
        console.error('Best Buy API rate limit exceeded or key not approved');
      }
      throw new Error(`Best Buy API error: ${response.status}`);
    }
    
    const data: BestBuySearchResponse = await response.json();
    
    return data.products.map(normalizeBestBuyProduct);
  } catch (error) {
    console.error('Best Buy search error:', error);
    return [];
  }
}

/**
 * Get product by SKU (uses the "in" operator for batch fetching)
 */
export async function getBestBuyProductsBySku(
  skus: string[]
): Promise<NormalizedProduct[]> {
  if (!BEST_BUY_API_KEY || skus.length === 0) {
    return [];
  }

  try {
    // Use the "in" operator for efficient batch lookup (as recommended in ToS)
    const skuList = skus.join(',');
    const url = `${BEST_BUY_API_BASE}/products(sku in(${skuList}))?apiKey=${BEST_BUY_API_KEY}&format=json&show=sku,name,regularPrice,salePrice,onSale,customerReviewAverage,customerReviewCount,manufacturer,image,thumbnailImage,largeFrontImage,url,addToCartUrl,inStoreAvailability,onlineAvailability,shippingCost,freeShipping,shortDescription,categoryPath`;
    
    const response = await rateLimitedFetch(url);
    
    if (!response.ok) {
      throw new Error(`Best Buy API error: ${response.status}`);
    }
    
    const data: BestBuySearchResponse = await response.json();
    
    return data.products.map(normalizeBestBuyProduct);
  } catch (error) {
    console.error('Best Buy product fetch error:', error);
    return [];
  }
}

/**
 * Search by category
 */
export async function searchBestBuyByCategory(
  categoryId: string,
  filters?: ProductFilters,
  limit: number = 20
): Promise<NormalizedProduct[]> {
  if (!BEST_BUY_API_KEY) {
    return [];
  }

  try {
    const priceFilter = filters?.maxPriceCents 
      ? `&salePrice<=${filters.maxPriceCents / 100}` 
      : '';
    
    const url = `${BEST_BUY_API_BASE}/products(categoryPath.id=${categoryId}${priceFilter})?apiKey=${BEST_BUY_API_KEY}&format=json&show=sku,name,regularPrice,salePrice,onSale,customerReviewAverage,customerReviewCount,manufacturer,image,thumbnailImage,largeFrontImage,url,addToCartUrl,inStoreAvailability,onlineAvailability,shippingCost,freeShipping,shortDescription,categoryPath&pageSize=${limit}&sort=bestSellingRank.asc`;
    
    const response = await rateLimitedFetch(url);
    
    if (!response.ok) {
      throw new Error(`Best Buy API error: ${response.status}`);
    }
    
    const data: BestBuySearchResponse = await response.json();
    
    return data.products.map(normalizeBestBuyProduct);
  } catch (error) {
    console.error('Best Buy category search error:', error);
    return [];
  }
}

/**
 * Common Best Buy category IDs for gift searches
 */
export const BEST_BUY_GIFT_CATEGORIES = {
  // Electronics
  'laptops': 'abcat0502000',
  'tablets': 'pcmcat209000050006',
  'headphones': 'abcat0204000',
  'speakers': 'abcat0205000',
  'smartwatches': 'pcmcat332000050000',
  'cameras': 'abcat0401000',
  'gaming': 'abcat0700000',
  
  // Home
  'smart_home': 'pcmcat254000050002',
  'small_appliances': 'abcat0912000',
  'coffee_makers': 'abcat0912005',
  
  // Entertainment
  'movies': 'abcat0600000',
  'music': 'cat02001',
  'video_games': 'abcat0700000',
  
  // Fitness
  'fitness_trackers': 'pcmcat242800050021',
};

