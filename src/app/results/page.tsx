'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useOnboardingStore } from '@/lib/store/onboardingStore';
import { useAuthStore } from '@/lib/firebase/auth';
import { RecipientTabs } from '@/components/results/RecipientTabs';
import { LaneSection } from '@/components/results/LaneSection';
import { CartDrawer } from '@/components/results/CartDrawer';
import { SignupBanner } from '@/components/results/SignupBanner';
import { SignupModal } from '@/components/results/SignupModal';
import { Button } from '@/components/ui/Button';
import { LoadingProgress } from '@/components/wizard/LoadingProgress';
import { NormalizedProduct, LanedRecommendations } from '@/lib/types/product';
import { trackRecommendationShown, type RecommendationShown, type RecommendationFactors } from '@/lib/analytics/tracking';

export default function ResultsPage() {
  const router = useRouter();
  const { user } = useAuthStore();
  const {
    recipients,
    recommendations,
    cart,
    isGenerating,
    setRecommendations,
    setIsGenerating,
    occasion,
    isPrimeMember,
  } = useOnboardingStore();

  const [activeRecipientId, setActiveRecipientId] = useState<string>('');
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isSignupModalOpen, setIsSignupModalOpen] = useState(false);
  const [signupTrigger, setSignupTrigger] = useState<'save_plan' | 'exit' | 'add_to_cart' | 'checkout' | 'view_results' | 'save_cart'>('save_plan');
  const [showBanner, setShowBanner] = useState(true);
  const [showResultsGate, setShowResultsGate] = useState(false);
  const [hasSkippedResultsSignup, setHasSkippedResultsSignup] = useState(false);
  const [generationProgress, setGenerationProgress] = useState(0);
  const [recommendationIds, setRecommendationIds] = useState<Record<string, string>>({});

  // Set initial active recipient
  useEffect(() => {
    if (recipients.length > 0 && !activeRecipientId) {
      setActiveRecipientId(recipients[0].id);
    }
  }, [recipients, activeRecipientId]);

  // REQUIRE AUTHENTICATION BEFORE GENERATING RECOMMENDATIONS
  useEffect(() => {
    // Don't generate recommendations if user is not authenticated
    if (!user) {
      setIsGenerating(false);
      return;
    }
    
    // Generate recommendations if not already generated and user is authenticated
    if (!recommendations && recipients.length > 0 && !isGenerating && user) {
      generateRecommendations();
    }
  }, [recommendations, recipients, isGenerating, user]);

  // Show signup modal if user is not authenticated
  useEffect(() => {
    if (!user && recipients.length > 0) {
      setIsSignupModalOpen(true);
      setSignupTrigger('view_results');
    }
  }, [user, recipients.length]);

  const generateRecommendations = async () => {
    setIsGenerating(true);
    setGenerationProgress(0);
    
    // Realistic progress estimation based on typical API call durations
    // Total estimated time: ~15-25 seconds (varies by API response times)
    const startTime = Date.now();
    const estimatedTotalTime = 20000; // 20 seconds average
    
    // Progress estimation - more realistic curve based on actual elapsed time
    const progressInterval = setInterval(() => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(Math.floor((elapsed / estimatedTotalTime) * 90), 90); // Cap at 90% until done
      setGenerationProgress(progress);
    }, 200); // Update every 200ms for smoother progress
    
    try {
      const response = await fetch('/api/recommendations/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          recipients, 
          occasion: occasion || 'just_because',
          isPrimeMember: isPrimeMember ?? undefined,
        }),
      });

      if (response.ok) {
        const data = await response.json();
        setRecommendations(data.recommendations);
        
        // Track recommendation shown with all factors
        if (user && data.recommendations) {
          try {
            const newRecommendationIds: Record<string, string> = {};
            
            for (const [recipientId, rec] of Object.entries(data.recommendations)) {
              const recipient = recipients.find(r => r.id === recipientId);
              if (!recipient) continue;
              
              const recData = rec as LanedRecommendations;
              const trackingData = data.tracking?.[recipientId];
              
              const factors: RecommendationFactors = {
                recipient: {
                  id: recipient.id,
                  name: recipient.name,
                  relationship: recipient.relationship,
                  ageRange: recipient.ageRange,
                  interests: recipient.interests,
                  vibeTags: recipient.vibeTags,
                  budgetCents: recipient.budgetCents,
                  needByDate: recipient.needByDate,
                  sliders: recipient.sliders,
                },
                occasion: occasion || 'just_because',
                isPrimeMember: isPrimeMember ?? undefined,
                searchQueries: trackingData?.searchQueries || [],
                sources: trackingData?.sources || { bestsellers: 0, searchResults: 0, cached: 0 },
                scoring: {
                  chatGptScores: trackingData?.scoring?.chatGptScores || {},
                  hybridScores: trackingData?.scoring?.hybridScores || {},
                  laneAssignments: trackingData?.scoring?.laneAssignments || {},
                },
              };
              
              const recommendationShown: RecommendationShown = {
                recommendationId: recData.recipientId,
                recipientId: recipient.id,
                factors,
                products: recData.items.map((item) => {
                  const lane = recData.lanes.safe.includes(item.id) ? 'safe' :
                              recData.lanes.personalized.includes(item.id) ? 'personalized' : 'unique';
                  return {
                    id: item.id,
                    asin: item.retailerProductId,
                    title: item.title,
                    price: item.price.amountCents,
                    rating: item.rating,
                    reviewCount: item.reviewCount,
                    lane,
                    whyThisFits: item.whyThisFits || '',
                    finalScore: trackingData?.scoring?.hybridScores?.[item.id],
                    isBestseller: trackingData?.bestsellerAsins?.includes(item.retailerProductId) || false,
                    source: trackingData?.sources?.productSources?.[item.id] || 'search',
                  };
                }),
                generatedAt: new Date(),
              };
              
              const recId = await trackRecommendationShown(user.uid, recommendationShown);
              newRecommendationIds[recipientId] = recId;
            }
            
            setRecommendationIds(newRecommendationIds);
          } catch (error) {
            console.error('Error tracking recommendation:', error);
            // Don't fail the request if tracking fails
          }
        }
        
        // Complete progress
        setGenerationProgress(100);
        clearInterval(progressInterval);
      }
    } catch (error) {
      console.error('Error generating recommendations:', error);
      clearInterval(progressInterval);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSignupPrompt = (trigger: typeof signupTrigger) => {
    if (user) {
      // Already logged in
      if (trigger === 'checkout') {
        handleCheckout();
      }
      return;
    }
    setSignupTrigger(trigger);
    setIsSignupModalOpen(true);
  };

  const handleSignupSuccess = () => {
    setIsSignupModalOpen(false);
    setShowBanner(false);
    setShowResultsGate(false);
    
    // If was trying to checkout, proceed
    if (signupTrigger === 'checkout') {
      handleCheckout();
    }
  };

  const handleSkipResultsSignup = () => {
    setShowResultsGate(false);
    setHasSkippedResultsSignup(true);
    if (typeof window !== 'undefined') {
      localStorage.setItem('skipped_results_signup', 'true');
    }
  };

  const handleCheckout = () => {
    if (!user) {
      handleSignupPrompt('checkout');
      return;
    }
    // Navigate to dashboard/cart
    router.push('/app/cart');
  };

  const handleAddToCart = () => {
    // Show cart drawer
    setIsCartOpen(true);
    // Optionally show signup prompt
    if (!user && cart.items.length === 0) {
      // Don't interrupt the first add
    } else if (!user && cart.items.length >= 2) {
      setTimeout(() => handleSignupPrompt('add_to_cart'), 500);
    }
  };

  // Get active recipient's recommendations
  const activeRecs = recommendations?.[activeRecipientId];
  const activeRecipient = recipients.find((r) => r.id === activeRecipientId);

  // Get products by lane
  const getProductsForLane = (laneIds: string[] | undefined): NormalizedProduct[] => {
    if (!laneIds || !activeRecs) return [];
    return laneIds
      .map((id) => activeRecs.items.find((item) => item.id === id))
      .filter((item): item is NormalizedProduct => !!item);
  };

  const safeProducts = getProductsForLane(activeRecs?.lanes.safe);
  const personalizedProducts = getProductsForLane(activeRecs?.lanes.personalized);
  const uniqueProducts = getProductsForLane(activeRecs?.lanes.unique);

  // Redirect if no recipients
  if (recipients.length === 0) {
    return (
      <div className="min-h-screen bg-hero flex flex-col items-center justify-center p-8 text-center">
        <h1 className="text-2xl font-bold text-white mb-4">
          No recipients found
        </h1>
        <p className="text-[var(--dark-300)] mb-6">
          Please complete the onboarding wizard first to get gift recommendations.
        </p>
        <Link href="/onboarding/1">
          <Button>Start Over</Button>
        </Link>
      </div>
    );
  }

  // REQUIRE AUTHENTICATION - Show signup modal if not authenticated
  if (!user) {
    return (
      <div className="min-h-screen bg-hero flex flex-col items-center justify-center p-8">
        <SignupModal
          isOpen={isSignupModalOpen}
          onClose={() => {
            // Don't allow closing - require signup
            router.push('/');
          }}
          onSuccess={() => {
            setIsSignupModalOpen(false);
            // User signed up, recommendations will generate automatically
          }}
          trigger={signupTrigger}
        />
      </div>
    );
  }

  // Loading state
  if (isGenerating) {
    return (
      <div className="min-h-screen bg-hero flex flex-col items-center justify-center p-8">
        <LoadingProgress 
          occasion={occasion || 'just_because'} 
          progress={generationProgress} 
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[var(--dark-950)]">
      {/* Header */}
      <header className="sticky top-0 z-40 glass border-b border-[var(--dark-700)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <Link href="/" className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[var(--coral-500)] to-[var(--coral-600)] flex items-center justify-center">
                <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v13m0-13V6a2 2 0 112 2h-2zm0 0V5.5A2.5 2.5 0 109.5 8H12zm-7 4h14M5 12a2 2 0 110-4h14a2 2 0 110 4M5 12v7a2 2 0 002 2h10a2 2 0 002-2v-7" />
                </svg>
              </div>
              <span className="text-lg font-bold text-white heading-display hidden sm:block">
                GiftCart<span className="text-[var(--coral-400)]">AI</span>
              </span>
            </Link>

            <div className="flex items-center gap-4">
              {/* Regenerate button */}
              <Button
                variant="ghost"
                size="sm"
                onClick={generateRecommendations}
                leftIcon={
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                  </svg>
                }
              >
                <span className="hidden sm:inline">Regenerate</span>
              </Button>

              {/* Save button */}
              {!user && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleSignupPrompt('save_plan')}
                  leftIcon={
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" />
                    </svg>
                  }
                >
                  <span className="hidden sm:inline">Save Plan</span>
                </Button>
              )}

              {/* Cart button */}
              <button
                onClick={() => setIsCartOpen(true)}
                className="relative p-2 hover:bg-[var(--dark-700)] rounded-lg transition-colors"
              >
                <svg className="w-6 h-6 text-[var(--dark-200)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
                {cart.itemCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-5 h-5 flex items-center justify-center bg-[var(--coral-500)] text-white text-xs font-bold rounded-full">
                    {cart.itemCount}
                  </span>
                )}
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 pb-32">
        {/* Page Title */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white heading-display mb-2">
            Gift Recommendations
          </h1>
          <p className="text-[var(--dark-300)]">
            Personalized picks for {recipients.length === 1 ? activeRecipient?.name : `${recipients.length} recipients`}
          </p>
        </div>

        {/* Recipient Tabs */}
        <RecipientTabs
          recipients={recipients}
          activeRecipientId={activeRecipientId}
          onSelect={setActiveRecipientId}
        />

        {/* Active Recipient Info */}
        {activeRecipient && (
          <div className="mb-8 p-4 bg-[var(--dark-800)] rounded-xl border border-[var(--dark-700)]">
            <div className="flex flex-wrap items-center gap-4">
              <div>
                <span className="text-sm text-[var(--dark-400)]">Shopping for</span>
                <h2 className="text-lg font-bold text-white">
                  {activeRecipient.name || 'Recipient'}
                </h2>
              </div>
              <div className="h-8 w-px bg-[var(--dark-700)] hidden sm:block" />
              <div>
                <span className="text-sm text-[var(--dark-400)]">Budget</span>
                <p className="font-semibold text-white">
                  ${(activeRecipient.budgetCents / 100).toFixed(0)}
                </p>
              </div>
              <div className="h-8 w-px bg-[var(--dark-700)] hidden sm:block" />
              <div>
                <span className="text-sm text-[var(--dark-400)]">Need by</span>
                <p className="font-semibold text-white">
                  {activeRecipient.needByDate
                    ? new Date(activeRecipient.needByDate).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                      })
                    : 'Flexible'}
                </p>
              </div>
              {activeRecipient.interests.length > 0 && (
                <>
                  <div className="h-8 w-px bg-[var(--dark-700)] hidden sm:block" />
                  <div className="flex-1">
                    <span className="text-sm text-[var(--dark-400)]">Interests</span>
                    <div className="flex flex-wrap gap-1 mt-1">
                      {activeRecipient.interests.slice(0, 4).map((interest) => (
                        <span
                          key={interest}
                          className="px-2 py-0.5 bg-[var(--coral-500)]/20 text-[var(--coral-400)] text-xs rounded-full"
                        >
                          {interest}
                        </span>
                      ))}
                      {activeRecipient.interests.length > 4 && (
                        <span className="px-2 py-0.5 text-[var(--dark-400)] text-xs">
                          +{activeRecipient.interests.length - 4} more
                        </span>
                      )}
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        )}

        {/* Recommendation Lanes */}
        {!activeRecs ? (
          <div className="text-center py-12">
            <p className="text-[var(--dark-300)]">No recommendations generated yet.</p>
            <Button className="mt-4" onClick={generateRecommendations}>
              Generate Recommendations
            </Button>
          </div>
        ) : showResultsGate ? null : (
          <>
            <LaneSection
              title="Safe Bets"
              description="Highly-rated crowd-pleasers that are sure to delight"
              icon={
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                </svg>
              }
              products={safeProducts}
              recipientId={activeRecipientId}
              recommendationId={recommendationIds[activeRecipientId]}
              color="safe"
              onAddToCart={handleAddToCart}
            />

            <LaneSection
              title="Personalized Picks"
              description="Matched to their specific interests and preferences"
              icon={
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                </svg>
              }
              products={personalizedProducts}
              recipientId={activeRecipientId}
              recommendationId={recommendationIds[activeRecipientId]}
              color="personalized"
              onAddToCart={handleAddToCart}
            />

            <LaneSection
              title="Unique Finds"
              description="Distinctive options for the person who has everything"
              icon={
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
                </svg>
              }
              products={uniqueProducts}
              recipientId={activeRecipientId}
              recommendationId={recommendationIds[activeRecipientId]}
              color="unique"
              onAddToCart={handleAddToCart}
            />
          </>
        )}
      </main>

      {/* Signup Banner */}
      {!user && showBanner && (
        <SignupBanner onSignup={() => handleSignupPrompt('save_plan')} />
      )}

      {/* Cart Drawer */}
      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        onCheckout={() => handleSignupPrompt('checkout')}
      />

      {/* Results Gate Signup Modal */}
      {showResultsGate && (
        <SignupModal
          isOpen={true}
          onClose={handleSkipResultsSignup}
          onSuccess={handleSignupSuccess}
          trigger="view_results"
          allowSkip={true}
          onSkip={handleSkipResultsSignup}
        />
      )}

      {/* Other Signup Modals */}
      <SignupModal
        isOpen={isSignupModalOpen && !showResultsGate}
        onClose={() => setIsSignupModalOpen(false)}
        onSuccess={handleSignupSuccess}
        trigger={signupTrigger}
      />

      {/* Footer with retailer attribution - Required for API compliance */}
      <footer className="fixed bottom-0 left-0 right-0 bg-[var(--dark-900)]/95 backdrop-blur-sm border-t border-[var(--dark-700)] py-3 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-center gap-6 text-xs text-[var(--dark-400)]">
            <span>Product data powered by:</span>
            <a 
              href="https://developer.bestbuy.com" 
              target="_blank" 
              rel="noopener noreferrer"
              className="flex items-center gap-2 hover:opacity-80 transition-opacity"
            >
              <img 
                src="https://developer.bestbuy.com/images/bestbuy-logo.png" 
                alt="Best Buy Developer API" 
                className="h-4 w-auto"
              />
            </a>
            {/* Add more retailer logos as you integrate them */}
          </div>
        </div>
      </footer>
    </div>
  );
}
