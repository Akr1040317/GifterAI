/**
 * API Configuration
 * Centralized configuration for external APIs
 */

export const RAPIDAPI_KEY = process.env.RAPIDAPI_KEY || '';
export const RAPIDAPI_HOST = process.env.RAPIDAPI_HOST || 'real-time-amazon-data.p.rapidapi.com';
export const OPENAI_API_KEY = process.env.OPENAI_API_KEY || '';

// API Rate Limiting Configuration
export const API_CONFIG = {
  rapidapi: {
    requestsPerSecond: 2, // Conservative rate limit
    maxRetries: 3,
    retryDelayMs: 1000,
  },
  openai: {
    maxRetries: 2,
    retryDelayMs: 2000,
    timeoutMs: 30000,
  },
};

// Feature flags
export const FEATURES = {
  rapidApiEnabled: !!RAPIDAPI_KEY,
  openAiEnabled: !!OPENAI_API_KEY,
  cachingEnabled: true, // Enable Firestore caching
};

/**
 * Validate API configuration
 */
export function validateApiConfig(): { valid: boolean; missing: string[] } {
  const missing: string[] = [];
  
  if (!RAPIDAPI_KEY) {
    missing.push('RAPIDAPI_KEY');
  }
  
  if (!OPENAI_API_KEY) {
    missing.push('OPENAI_API_KEY');
  }
  
  return {
    valid: missing.length === 0,
    missing,
  };
}
