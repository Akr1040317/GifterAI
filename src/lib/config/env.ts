/**
 * Environment Variables Configuration
 * 
 * Create a .env.local file in the project root with these variables.
 * 
 * Required variables:
 * - Firebase config (already set in firebase/config.ts)
 * - BEST_BUY_API_KEY for product search
 * 
 * Optional variables:
 * - Stripe keys for payments
 * - Other retailer API keys
 */

// Retailer API Keys
export const BEST_BUY_API_KEY = process.env.BEST_BUY_API_KEY || '';
export const AMAZON_ACCESS_KEY = process.env.AMAZON_ACCESS_KEY || '';
export const AMAZON_SECRET_KEY = process.env.AMAZON_SECRET_KEY || '';
export const AMAZON_PARTNER_TAG = process.env.AMAZON_PARTNER_TAG || '';
export const WALMART_API_KEY = process.env.WALMART_API_KEY || '';
export const WALMART_AFFILIATE_ID = process.env.WALMART_AFFILIATE_ID || '';
export const TARGET_API_KEY = process.env.TARGET_API_KEY || '';

// RapidAPI & OpenAI Keys
export const RAPIDAPI_KEY = process.env.RAPIDAPI_KEY || '';
export const RAPIDAPI_HOST = process.env.RAPIDAPI_HOST || 'real-time-amazon-data.p.rapidapi.com';
export const OPENAI_API_KEY = process.env.OPENAI_API_KEY || '';

// Stripe Configuration
export const STRIPE_PUBLISHABLE_KEY = process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY || '';
export const STRIPE_SECRET_KEY = process.env.STRIPE_SECRET_KEY || '';
export const STRIPE_WEBHOOK_SECRET = process.env.STRIPE_WEBHOOK_SECRET || '';

// Feature flags based on available APIs
export const FEATURES = {
  bestBuyEnabled: !!BEST_BUY_API_KEY,
  amazonEnabled: !!(AMAZON_ACCESS_KEY && AMAZON_SECRET_KEY && AMAZON_PARTNER_TAG),
  walmartEnabled: !!(WALMART_API_KEY && WALMART_AFFILIATE_ID),
  targetEnabled: !!TARGET_API_KEY,
  paymentsEnabled: !!(STRIPE_PUBLISHABLE_KEY && STRIPE_SECRET_KEY),
};

/**
 * Check if all required environment variables are set
 */
export function validateEnv(): { valid: boolean; missing: string[] } {
  const missing: string[] = [];
  
  // Best Buy is our primary retailer for MVP
  if (!BEST_BUY_API_KEY) {
    missing.push('BEST_BUY_API_KEY');
  }
  
  return {
    valid: missing.length === 0,
    missing,
  };
}




