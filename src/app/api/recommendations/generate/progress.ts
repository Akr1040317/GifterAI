/**
 * Progress Tracking for Recommendation Generation
 * Provides accurate progress estimates based on actual API call completion
 */

export interface GenerationProgress {
  step: 'bestsellers' | 'search_queries' | 'rapidapi_search' | 'chatgpt_scoring' | 'hybrid_scoring' | 'lane_assignment' | 'complete';
  progress: number; // 0-100
  message: string;
}

/**
 * Estimate progress based on step completion
 * Based on typical time distribution:
 * - Bestsellers: 15% (quick if cached, slower if API)
 * - Search queries (ChatGPT): 10% (usually fast)
 * - RapidAPI search: 30% (can be slow, multiple queries)
 * - ChatGPT scoring: 35% (slowest step, large prompt)
 * - Hybrid scoring: 5% (fast, local)
 * - Lane assignment: 5% (fast, local)
 */
export function getProgressForStep(step: GenerationProgress['step'], subProgress: number = 1.0): GenerationProgress {
  const stepProgressMap: Record<GenerationProgress['step'], { base: number; range: number; message: string }> = {
    bestsellers: { base: 0, range: 15, message: 'Finding popular products...' },
    search_queries: { base: 15, range: 10, message: 'Generating smart search queries...' },
    rapidapi_search: { base: 25, range: 30, message: 'Searching for personalized products...' },
    chatgpt_scoring: { base: 55, range: 35, message: 'Analyzing products with AI...' },
    hybrid_scoring: { base: 90, range: 5, message: 'Calculating final scores...' },
    lane_assignment: { base: 95, range: 5, message: 'Organizing recommendations...' },
    complete: { base: 100, range: 0, message: 'Complete!' },
  };

  const stepInfo = stepProgressMap[step];
  const progress = Math.min(stepInfo.base + (stepInfo.range * subProgress), 100);

  return {
    step,
    progress: Math.round(progress),
    message: stepInfo.message,
  };
}
