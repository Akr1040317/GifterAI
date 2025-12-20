/**
 * Recommendation Generation Logging
 * Logs user preferences, ChatGPT prompts/responses, RapidAPI calls, and final recommendations
 * for fine-tuning and analysis purposes
 */

import { collection, doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { db } from './config';
import type { Recipient, Occasion } from '@/lib/types/onboarding';
import type { NormalizedProduct } from '@/lib/types/product';
import type { GeneratedSearchQuery } from '@/lib/api/recommendations/queryGenerator';

export interface RecommendationLog {
  // User preferences
  userPreferences: {
    recipient: {
      id: string;
      name: string;
      relationship: string;
      ageRange?: string;
      interests: string[];
      vibeTags: string[];
      budgetCents: number;
      needByDate?: string;
      sliders: {
        practicalSentimental: number;
        safeUnique: number;
        budgetPremium: number;
      };
    };
    occasion: Occasion;
    isPrimeMember?: boolean;
  };

  // ChatGPT interactions
  chatgpt: {
    searchQueryGeneration?: {
      prompt: string;
      response: GeneratedSearchQuery[];
      timestamp: Date;
      tokensUsed?: number;
    };
    productScoring?: {
      prompt: string;
      response: Array<{
        asin: string;
        score: number;
        lane: string;
        whyThisFits: string;
      }>;
      timestamp: Date;
      tokensUsed?: number;
      productsScored: number;
    };
  };

  // RapidAPI interactions
  rapidapi: {
    searchQueries?: Array<{
      query: string;
      category?: string;
      productsReturned: number;
      products: Array<{
        asin: string;
        title: string;
        price: number;
        rating?: number;
        reviewCount?: number;
      }>;
      timestamp: Date;
    }>;
    bestsellers?: Array<{
      category: string;
      productsReturned: number;
      products: Array<{
        asin: string;
        title: string;
        price: number;
        rating?: number;
        reviewCount?: number;
      }>;
      timestamp: Date;
    }>;
  };

  // Final recommendations
  finalRecommendations: {
    totalProducts: number;
    products: Array<{
      id: string;
      asin: string;
      title: string;
      price: number;
      rating?: number;
      reviewCount?: number;
      lane: 'safe' | 'personalized' | 'unique';
      whyThisFits: string;
      finalScore?: number;
    }>;
    laneDistribution: {
      safe: number;
      personalized: number;
      unique: number;
    };
  };

  // Metadata
  metadata: {
    generatedAt: Date;
    userId?: string;
    sessionId?: string;
    processingTimeMs?: number;
  };
}

/**
 * Log recommendation generation data to Firebase
 */
export async function logRecommendationGeneration(
  logData: RecommendationLog,
  userId?: string
): Promise<string> {
  try {
    const logsRef = userId
      ? collection(db, 'users', userId, 'recommendationLogs')
      : collection(db, 'recommendationLogs');
    
    const logDoc = doc(logsRef);
    
    await setDoc(logDoc, {
      ...logData,
      metadata: {
        ...logData.metadata,
        generatedAt: serverTimestamp(),
      },
    });

    return logDoc.id;
  } catch (error) {
    console.error('[Logging] Error saving recommendation log:', error);
    throw error;
  }
}

/**
 * Log to console in a structured format
 */
export function logToConsole(logData: RecommendationLog) {
  console.log('\n');
  console.log('═══════════════════════════════════════════════════════════');
  console.log('📊 RECOMMENDATION GENERATION LOG');
  console.log('═══════════════════════════════════════════════════════════');
  
  // User Preferences
  console.log('\n👤 USER PREFERENCES:');
  console.log('  Recipient:', logData.userPreferences.recipient.name);
  console.log('  Relationship:', logData.userPreferences.recipient.relationship);
  console.log('  Age Range:', logData.userPreferences.recipient.ageRange || 'Not specified');
  console.log('  Interests:', logData.userPreferences.recipient.interests.join(', ') || 'None');
  console.log('  Vibe Tags:', logData.userPreferences.recipient.vibeTags.join(', ') || 'None');
  console.log('  Budget: $' + (logData.userPreferences.recipient.budgetCents / 100).toFixed(2));
  console.log('  Occasion:', logData.userPreferences.occasion);
  console.log('  Is Prime Member:', logData.userPreferences.isPrimeMember ?? 'Not specified');
  console.log('  Sliders:', {
    practicalSentimental: logData.userPreferences.recipient.sliders.practicalSentimental,
    safeUnique: logData.userPreferences.recipient.sliders.safeUnique,
    budgetPremium: logData.userPreferences.recipient.sliders.budgetPremium,
  });

  // ChatGPT Search Query Generation
  if (logData.chatgpt.searchQueryGeneration) {
    console.log('\n🤖 CHATGPT - SEARCH QUERY GENERATION:');
    console.log('  Prompt Length:', logData.chatgpt.searchQueryGeneration.prompt.length, 'chars');
    console.log('  Generated Queries:', logData.chatgpt.searchQueryGeneration.response.length);
    logData.chatgpt.searchQueryGeneration.response.forEach((q, i) => {
      console.log(`    ${i + 1}. "${q.query}" (${q.category || 'no category'})`);
      console.log(`       Reasoning: ${q.reasoning}`);
    });
    if (logData.chatgpt.searchQueryGeneration.tokensUsed) {
      console.log('  Tokens Used:', logData.chatgpt.searchQueryGeneration.tokensUsed);
    }
  }

  // RapidAPI Search Queries
  if (logData.rapidapi.searchQueries && logData.rapidapi.searchQueries.length > 0) {
    console.log('\n🔍 RAPIDAPI - SEARCH RESULTS:');
    logData.rapidapi.searchQueries.forEach((sq, i) => {
      console.log(`  Query ${i + 1}: "${sq.query}"`);
      console.log(`    Products Returned: ${sq.productsReturned}`);
      console.log(`    Sample Products (first 3):`);
      sq.products.slice(0, 3).forEach((p, j) => {
        console.log(`      ${j + 1}. ${p.title.substring(0, 60)}...`);
        console.log(`         ASIN: ${p.asin}, Price: $${(p.price / 100).toFixed(2)}, Rating: ${p.rating || 'N/A'}, Reviews: ${p.reviewCount || 0}`);
      });
    });
  }

  // RapidAPI Bestsellers
  if (logData.rapidapi.bestsellers && logData.rapidapi.bestsellers.length > 0) {
    console.log('\n⭐ RAPIDAPI - BESTSELLERS:');
    logData.rapidapi.bestsellers.forEach((bs, i) => {
      console.log(`  Category ${i + 1}: ${bs.category}`);
      console.log(`    Products Returned: ${bs.productsReturned}`);
      console.log(`    Sample Products (first 3):`);
      bs.products.slice(0, 3).forEach((p, j) => {
        console.log(`      ${j + 1}. ${p.title.substring(0, 60)}...`);
        console.log(`         ASIN: ${p.asin}, Price: $${(p.price / 100).toFixed(2)}, Rating: ${p.rating || 'N/A'}, Reviews: ${p.reviewCount || 0}`);
      });
    });
  }

  // ChatGPT Product Scoring
  if (logData.chatgpt.productScoring) {
    console.log('\n🤖 CHATGPT - PRODUCT SCORING:');
    console.log('  Prompt Length:', logData.chatgpt.productScoring.prompt.length, 'chars');
    console.log('  Products Scored:', logData.chatgpt.productScoring.productsScored);
    console.log('  Products Returned:', logData.chatgpt.productScoring.response.length);
    console.log('  Top 5 Scored Products:');
    logData.chatgpt.productScoring.response
      .sort((a, b) => b.score - a.score)
      .slice(0, 5)
      .forEach((p, i) => {
        console.log(`    ${i + 1}. Score: ${p.score}, Lane: ${p.lane}`);
        console.log(`       ASIN: ${p.asin}`);
        console.log(`       Why: ${p.whyThisFits}`);
      });
    if (logData.chatgpt.productScoring.tokensUsed) {
      console.log('  Tokens Used:', logData.chatgpt.productScoring.tokensUsed);
    }
  }

  // Final Recommendations
  console.log('\n🎁 FINAL RECOMMENDATIONS:');
  console.log('  Total Products:', logData.finalRecommendations.totalProducts);
  console.log('  Lane Distribution:', logData.finalRecommendations.laneDistribution);
  console.log('  Products by Lane:');
  ['safe', 'personalized', 'unique'].forEach(lane => {
    const laneProducts = logData.finalRecommendations.products.filter(p => p.lane === lane);
    if (laneProducts.length > 0) {
      console.log(`\n    ${lane.toUpperCase()} (${laneProducts.length}):`);
      laneProducts.forEach((p, i) => {
        console.log(`      ${i + 1}. ${p.title.substring(0, 50)}...`);
        console.log(`         ASIN: ${p.asin}, Price: $${(p.price / 100).toFixed(2)}, Score: ${p.finalScore || 'N/A'}`);
        console.log(`         Why: ${p.whyThisFits}`);
      });
    }
  });

  // Metadata
  console.log('\n📋 METADATA:');
  console.log('  Generated At:', logData.metadata.generatedAt.toISOString());
  if (logData.metadata.processingTimeMs) {
    console.log('  Processing Time:', logData.metadata.processingTimeMs, 'ms');
  }
  if (logData.metadata.userId) {
    console.log('  User ID:', logData.metadata.userId);
  }

  console.log('\n═══════════════════════════════════════════════════════════');
  console.log('\n');
}
