/**
 * Firebase Product Caching
 * Caches bestsellers and tracks product popularity
 */

import { 
  collection, 
  doc, 
  setDoc, 
  getDoc,
  getDocs,
  updateDoc,
  query,
  where,
  orderBy,
  serverTimestamp,
  Timestamp,
  increment
} from 'firebase/firestore';
import { db } from './config';
import { NormalizedProduct } from '@/lib/types/product';

// ============================================
// BESTSELLER CACHING
// ============================================

export interface CachedBestsellers {
  category: string;
  products: NormalizedProduct[];
  cachedAt: Timestamp;
  expiresAt: Timestamp;
}

const CACHE_DURATION_HOURS = 24;

/**
 * Cache bestsellers for a category
 */
export async function cacheBestsellers(
  category: string,
  products: NormalizedProduct[]
): Promise<void> {
  const bestsellersRef = doc(db, 'bestsellers', category);
  const now = serverTimestamp() as Timestamp;
  const expiresAt = new Date();
  expiresAt.setHours(expiresAt.getHours() + CACHE_DURATION_HOURS);

  await setDoc(bestsellersRef, {
    category,
    products,
    cachedAt: now,
    expiresAt: Timestamp.fromDate(expiresAt),
  }, { merge: true });

  console.log(`[Firebase] Cached ${products.length} bestsellers for category: ${category}`);
}

/**
 * Get cached bestsellers for a category
 */
export async function getCachedBestsellers(
  category: string
): Promise<CachedBestsellers | null> {
  const bestsellersRef = doc(db, 'bestsellers', category);
  const docSnap = await getDoc(bestsellersRef);

  if (!docSnap.exists()) {
    return null;
  }

  const data = docSnap.data() as CachedBestsellers;
  
  // Check if cache is expired
  if (data.expiresAt && data.expiresAt.toMillis() < Date.now()) {
    console.log(`[Firebase] Cache expired for category: ${category}`);
    return null;
  }

  return data;
}

/**
 * Check if cache is expired
 */
export function isCacheExpired(cached: CachedBestsellers): boolean {
  if (!cached.expiresAt) return true;
  return cached.expiresAt.toMillis() < Date.now();
}

// ============================================
// PRODUCT POPULARITY TRACKING
// ============================================

export interface ProductPopularity {
  asin: string;
  productData: NormalizedProduct;
  category: string;
  popularityScore: number;
  viewCount: number;
  selectionCount: number;
  cachedAt: Timestamp;
  lastUpdated: Timestamp;
}

/**
 * Cache individual product with popularity data
 */
export async function cacheProduct(
  product: NormalizedProduct,
  category: string
): Promise<void> {
  const asin = product.retailerProductId;
  const productRef = doc(db, 'products', asin);

  await setDoc(productRef, {
    asin,
    productData: product,
    category,
    cachedAt: serverTimestamp(),
    lastUpdated: serverTimestamp(),
  }, { merge: true });
}

/**
 * Get cached product
 */
export async function getCachedProduct(asin: string): Promise<ProductPopularity | null> {
  const productRef = doc(db, 'products', asin);
  const docSnap = await getDoc(productRef);

  if (!docSnap.exists()) {
    return null;
  }

  return docSnap.data() as ProductPopularity;
}

/**
 * Track product view (increment view count)
 */
export async function trackProductView(asin: string): Promise<void> {
  const productRef = doc(db, 'products', asin);
  
  await updateDoc(productRef, {
    viewCount: increment(1),
    lastUpdated: serverTimestamp(),
  });
}

/**
 * Track product selection (increment selection count)
 */
export async function trackProductSelection(asin: string): Promise<void> {
  const productRef = doc(db, 'products', asin);
  
  await updateDoc(productRef, {
    selectionCount: increment(1),
    lastUpdated: serverTimestamp(),
  });

  // Update popularity score
  await updateProductPopularityScore(asin);
}

/**
 * Update popularity score based on views and selections
 */
async function updateProductPopularityScore(asin: string): Promise<void> {
  const productRef = doc(db, 'products', asin);
  const docSnap = await getDoc(productRef);

  if (!docSnap.exists()) {
    return;
  }

  const data = docSnap.data() as ProductPopularity;
  const viewCount = data.viewCount || 0;
  const selectionCount = data.selectionCount || 0;

  // Calculate popularity score (0-100)
  // Views: 1 point per 10 views (max 50)
  // Selections: 10 points per selection (max 50)
  const viewScore = Math.min(viewCount / 10, 50);
  const selectionScore = Math.min(selectionCount * 10, 50);
  const popularityScore = viewScore + selectionScore;

  await updateDoc(productRef, {
    popularityScore,
    lastUpdated: serverTimestamp(),
  });
}

/**
 * Get popular products from cache (sorted by popularity score)
 */
export async function getPopularProducts(
  category?: string,
  limit: number = 20
): Promise<ProductPopularity[]> {
  let q;
  
  if (category) {
    q = query(
      collection(db, 'products'),
      where('category', '==', category),
      orderBy('popularityScore', 'desc'),
      orderBy('lastUpdated', 'desc')
    );
  } else {
    q = query(
      collection(db, 'products'),
      orderBy('popularityScore', 'desc'),
      orderBy('lastUpdated', 'desc')
    );
  }

  const snapshot = await getDocs(q);
  const products = snapshot.docs
    .map(doc => doc.data() as ProductPopularity)
    .filter(p => p.popularityScore > 0)
    .slice(0, limit);

  return products;
}

/**
 * Batch cache multiple products
 */
export async function batchCacheProducts(
  products: NormalizedProduct[],
  category: string
): Promise<void> {
  const batch = products.map(product => cacheProduct(product, category));
  await Promise.all(batch);
  console.log(`[Firebase] Batch cached ${products.length} products for category: ${category}`);
}
