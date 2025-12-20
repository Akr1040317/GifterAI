'use client';

import { useParams, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useOnboardingStore, selectCanProceedFromStep } from '@/lib/store/onboardingStore';
import { WizardNavigation } from '@/components/wizard/WizardNavigation';
import { Button } from '@/components/ui/Button';
import { Chip } from '@/components/ui/Chip';
import { BudgetSlider } from '@/components/ui/Slider';
import { DatePicker } from '@/components/ui/DatePicker';
import { RecipientBuilder } from '@/components/wizard/RecipientBuilder';
import { InterestSelector } from '@/components/wizard/InterestSelector';
import { PreferenceSliders } from '@/components/wizard/PreferenceSliders';
import { OnboardingSignupPrompt } from '@/components/wizard/OnboardingSignupPrompt';
import { LoadingProgress } from '@/components/wizard/LoadingProgress';
import {
  Occasion,
  AcquisitionSource,
  RecipientCount,
} from '@/lib/types/onboarding';

// Step components
function Step1Welcome() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] text-center">
      <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-[var(--coral-500)] to-[var(--coral-600)] flex items-center justify-center mb-8 animate-slide-up">
        <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v13m0-13V6a2 2 0 112 2h-2zm0 0V5.5A2.5 2.5 0 109.5 8H12zm-7 4h14M5 12a2 2 0 110-4h14a2 2 0 110 4M5 12v7a2 2 0 002 2h10a2 2 0 002-2v-7" />
        </svg>
      </div>
      
      <h1 className="heading-display text-3xl sm:text-4xl text-white mb-4 animate-slide-up stagger-2">
        Let&apos;s find the <span className="text-gradient">perfect gifts</span>
      </h1>
      
      <p className="text-lg text-[var(--dark-300)] mb-8 max-w-md animate-slide-up stagger-3">
        In just a few minutes, we&apos;ll learn about your recipients and find personalized gift ideas from top retailers.
      </p>
      
      <div className="flex flex-wrap items-center justify-center gap-6 text-sm text-[var(--dark-400)] animate-slide-up stagger-4">
        <div className="flex items-center gap-2">
          <svg className="w-5 h-5 text-[var(--success)]" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
          </svg>
          No account needed
        </div>
        <div className="flex items-center gap-2">
          <svg className="w-5 h-5 text-[var(--success)]" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
          </svg>
          Free to try
        </div>
        <div className="flex items-center gap-2">
          <svg className="w-5 h-5 text-[var(--success)]" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
          </svg>
          ~3 minutes
        </div>
      </div>
    </div>
  );
}

function Step2Intent() {
  const { occasion, acquisitionSource, isPrimeMember, setOccasion, setAcquisitionSource, setIsPrimeMember } = useOnboardingStore();

  const occasions: { value: Occasion; label: string; icon: string }[] = [
    { value: 'christmas', label: 'Christmas', icon: '🎄' },
    { value: 'birthday', label: 'Birthday', icon: '🎂' },
    { value: 'anniversary', label: 'Anniversary', icon: '💕' },
    { value: 'wedding', label: 'Wedding', icon: '💒' },
    { value: 'graduation', label: 'Graduation', icon: '🎓' },
    { value: 'baby_shower', label: 'Baby Shower', icon: '👶' },
    { value: 'housewarming', label: 'Housewarming', icon: '🏠' },
    { value: 'valentines', label: "Valentine's", icon: '❤️' },
    { value: 'mothers_day', label: "Mother's Day", icon: '💐' },
    { value: 'fathers_day', label: "Father's Day", icon: '👔' },
    { value: 'thank_you', label: 'Thank You', icon: '🙏' },
    { value: 'just_because', label: 'Just Because', icon: '✨' },
  ];

  const sources: { value: AcquisitionSource; label: string }[] = [
    { value: 'google_search', label: 'Google search' },
    { value: 'social_media', label: 'Social media' },
    { value: 'friend_referral', label: 'Friend referral' },
    { value: 'advertisement', label: 'Advertisement' },
    { value: 'blog_article', label: 'Blog/article' },
    { value: 'other', label: 'Other' },
  ];

  return (
    <div className="space-y-8">
      <div className="text-center">
        <h1 className="heading-display text-2xl sm:text-3xl text-white mb-2">
          What&apos;s the occasion?
        </h1>
        <p className="text-[var(--dark-300)]">
          This helps us suggest appropriate gifts
        </p>
      </div>

      <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
        {occasions.map((occ) => (
          <button
            key={occ.value}
            onClick={() => setOccasion(occ.value)}
            className={`
              p-4 rounded-xl border-2 transition-all duration-200
              flex flex-col items-center gap-2
              ${
                occasion === occ.value
                  ? 'border-[var(--coral-500)] bg-[var(--coral-500)]/20'
                  : 'border-[var(--dark-700)] hover:border-[var(--dark-600)] bg-[var(--dark-800)]'
              }
            `}
          >
            <span className="text-2xl">{occ.icon}</span>
            <span className="text-sm font-medium text-white">{occ.label}</span>
          </button>
        ))}
      </div>

      <div>
        <label className="block mb-3 text-sm font-medium text-[var(--dark-200)]">
          How did you hear about us?
        </label>
        <div className="flex flex-wrap gap-2">
          {sources.map((source) => (
            <Chip
              key={source.value}
              selected={acquisitionSource === source.value}
              onClick={() => setAcquisitionSource(source.value)}
            >
              {source.label}
            </Chip>
          ))}
        </div>
      </div>

      <div>
        <label className="block mb-3 text-sm font-medium text-[var(--dark-200)]">
          Are you an Amazon Prime member?
        </label>
        <p className="text-xs text-[var(--dark-400)] mb-3">
          This helps us show accurate delivery dates
        </p>
        <div className="flex gap-3">
          <button
            onClick={() => setIsPrimeMember(true)}
            className={`
              flex-1 p-4 rounded-xl border-2 transition-all duration-200
              ${
                isPrimeMember === true
                  ? 'border-[var(--coral-500)] bg-[var(--coral-500)]/20'
                  : 'border-[var(--dark-700)] hover:border-[var(--dark-600)] bg-[var(--dark-800)]'
              }
            `}
          >
            <div className="flex items-center justify-center gap-2">
              <span className="text-2xl">✓</span>
              <span className="text-white font-medium">Yes, I'm Prime</span>
            </div>
          </button>
          <button
            onClick={() => setIsPrimeMember(false)}
            className={`
              flex-1 p-4 rounded-xl border-2 transition-all duration-200
              ${
                isPrimeMember === false
                  ? 'border-[var(--coral-500)] bg-[var(--coral-500)]/20'
                  : 'border-[var(--dark-700)] hover:border-[var(--dark-600)] bg-[var(--dark-800)]'
              }
            `}
          >
            <div className="flex items-center justify-center gap-2">
              <span className="text-2xl">✗</span>
              <span className="text-white font-medium">No</span>
            </div>
          </button>
        </div>
      </div>
    </div>
  );
}

function Step3RecipientCount() {
  const { recipientCount, setRecipientCount } = useOnboardingStore();

  const counts: { value: RecipientCount; label: string; description: string }[] = [
    { value: '1', label: '1 person', description: 'Just one special gift' },
    { value: '2-3', label: '2-3 people', description: 'A small group' },
    { value: '4-6', label: '4-6 people', description: 'Medium list' },
    { value: '7+', label: '7+ people', description: 'Big gift list!' },
  ];

  return (
    <div className="space-y-8">
      <div className="text-center">
        <h1 className="heading-display text-2xl sm:text-3xl text-white mb-2">
          How many people are you shopping for?
        </h1>
        <p className="text-[var(--dark-300)]">
          You can always add more later
        </p>
      </div>

      <div className="grid grid-cols-2 gap-4">
        {counts.map((count) => (
          <button
            key={count.value}
            onClick={() => setRecipientCount(count.value)}
            className={`
              p-6 rounded-xl border-2 transition-all duration-200
              text-left
              ${
                recipientCount === count.value
                  ? 'border-[var(--coral-500)] bg-[var(--coral-500)]/20'
                  : 'border-[var(--dark-700)] hover:border-[var(--dark-600)] bg-[var(--dark-800)]'
              }
            `}
          >
            <span className="text-3xl font-bold text-white heading-display">
              {count.label}
            </span>
            <p className="text-sm text-[var(--dark-300)] mt-1">{count.description}</p>
          </button>
        ))}
      </div>

      {/* Show signup prompt after recipient count is selected */}
      {recipientCount && <OnboardingSignupPrompt />}
    </div>
  );
}

function Step4RecipientDetails() {
  const {
    recipients,
    currentRecipientIndex,
    updateRecipient,
    setCurrentRecipientIndex,
  } = useOnboardingStore();

  const currentRecipient = recipients[currentRecipientIndex];

  if (!currentRecipient) {
    return (
      <div className="text-center py-12">
        <p className="text-[var(--dark-300)]">No recipients found. Please go back and select a recipient count.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h1 className="heading-display text-2xl sm:text-3xl text-white mb-2">
          Tell us about your recipient
        </h1>
        <p className="text-[var(--dark-300)]">
          The more details, the better the recommendations
        </p>
      </div>

      {/* Recipient tabs if multiple */}
      {recipients.length > 1 && (
        <div className="flex gap-2 justify-center flex-wrap">
          {recipients.map((r, idx) => (
            <button
              key={r.id}
              onClick={() => setCurrentRecipientIndex(idx)}
              className={`
                px-4 py-2 rounded-full text-sm font-medium transition-all
                ${
                  idx === currentRecipientIndex
                    ? 'bg-[var(--coral-500)] text-white'
                    : 'bg-[var(--dark-700)] text-[var(--dark-300)] hover:bg-[var(--dark-600)]'
                }
              `}
            >
              {r.name || `Recipient ${idx + 1}`}
            </button>
          ))}
        </div>
      )}

      <RecipientBuilder
        recipient={currentRecipient}
        onUpdate={(updates) => updateRecipient(currentRecipient.id, updates)}
        recipientNumber={currentRecipientIndex + 1}
        totalRecipients={recipients.length}
      />
    </div>
  );
}

function Step5Budget() {
  const {
    recipients,
    currentRecipientIndex,
    setRecipientBudget,
    setRecipientNeedBy,
    setCurrentRecipientIndex,
  } = useOnboardingStore();

  const currentRecipient = recipients[currentRecipientIndex];

  if (!currentRecipient) return null;

  return (
    <div className="space-y-8">
      <div className="text-center">
        <h1 className="heading-display text-2xl sm:text-3xl text-white mb-2">
          Budget & timeline for {currentRecipient.name || 'this recipient'}
        </h1>
        <p className="text-[var(--dark-300)]">
          We&apos;ll find gifts that fit your budget and arrive on time
        </p>
      </div>

      {/* Recipient tabs if multiple */}
      {recipients.length > 1 && (
        <div className="flex gap-2 justify-center flex-wrap">
          {recipients.map((r, idx) => (
            <button
              key={r.id}
              onClick={() => setCurrentRecipientIndex(idx)}
              className={`
                px-4 py-2 rounded-full text-sm font-medium transition-all
                ${
                  idx === currentRecipientIndex
                    ? 'bg-[var(--coral-500)] text-white'
                    : 'bg-[var(--dark-700)] text-[var(--dark-300)] hover:bg-[var(--dark-600)]'
                }
              `}
            >
              {r.name || `Recipient ${idx + 1}`}
            </button>
          ))}
        </div>
      )}

      <div className="space-y-6 p-6 bg-[var(--dark-800)] rounded-2xl border border-[var(--dark-700)]">
        <div>
          <label className="block mb-4 text-sm font-medium text-[var(--dark-200)]">
            Budget
          </label>
          <BudgetSlider
            value={currentRecipient.budgetCents}
            onChange={(value) => setRecipientBudget(currentRecipient.id, value)}
          />
        </div>

        <div>
          <DatePicker
            label="Need by date"
            value={currentRecipient.needByDate}
            onChange={(date) => setRecipientNeedBy(currentRecipient.id, date)}
          />
        </div>
      </div>
    </div>
  );
}

function Step6Interests() {
  const {
    recipients,
    currentRecipientIndex,
    addRecipientInterest,
    removeRecipientInterest,
    toggleRecipientAvoid,
    setCurrentRecipientIndex,
  } = useOnboardingStore();

  const currentRecipient = recipients[currentRecipientIndex];

  if (!currentRecipient) return null;

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h1 className="heading-display text-2xl sm:text-3xl text-white mb-2">
          Interests for {currentRecipient.name || 'this recipient'}
        </h1>
        <p className="text-[var(--dark-300)]">
          Help us understand what they love (and what to avoid)
        </p>
      </div>

      {/* Recipient tabs if multiple */}
      {recipients.length > 1 && (
        <div className="flex gap-2 justify-center flex-wrap">
          {recipients.map((r, idx) => (
            <button
              key={r.id}
              onClick={() => setCurrentRecipientIndex(idx)}
              className={`
                px-4 py-2 rounded-full text-sm font-medium transition-all
                ${
                  idx === currentRecipientIndex
                    ? 'bg-[var(--coral-500)] text-white'
                    : 'bg-[var(--dark-700)] text-[var(--dark-300)] hover:bg-[var(--dark-600)]'
                }
              `}
            >
              {r.name || `Recipient ${idx + 1}`}
            </button>
          ))}
        </div>
      )}

      <InterestSelector
        interests={currentRecipient.interests}
        avoidConstraints={currentRecipient.avoidConstraints}
        onAddInterest={(interest) => addRecipientInterest(currentRecipient.id, interest)}
        onRemoveInterest={(interest) => removeRecipientInterest(currentRecipient.id, interest)}
        onToggleAvoid={(constraint) => toggleRecipientAvoid(currentRecipient.id, constraint)}
      />
    </div>
  );
}

function Step7Preferences() {
  const {
    recipients,
    currentRecipientIndex,
    setRecipientSliders,
    setCurrentRecipientIndex,
  } = useOnboardingStore();

  const currentRecipient = recipients[currentRecipientIndex];

  if (!currentRecipient) return null;

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h1 className="heading-display text-2xl sm:text-3xl text-white mb-2">
          Fine-tune preferences
        </h1>
        <p className="text-[var(--dark-300)]">
          Adjust these sliders to get better matches
        </p>
      </div>

      {/* Recipient tabs if multiple */}
      {recipients.length > 1 && (
        <div className="flex gap-2 justify-center flex-wrap">
          {recipients.map((r, idx) => (
            <button
              key={r.id}
              onClick={() => setCurrentRecipientIndex(idx)}
              className={`
                px-4 py-2 rounded-full text-sm font-medium transition-all
                ${
                  idx === currentRecipientIndex
                    ? 'bg-[var(--coral-500)] text-white'
                    : 'bg-[var(--dark-700)] text-[var(--dark-300)] hover:bg-[var(--dark-600)]'
                }
              `}
            >
              {r.name || `Recipient ${idx + 1}`}
            </button>
          ))}
        </div>
      )}

      <PreferenceSliders
        sliders={currentRecipient.sliders}
        onUpdate={(sliders) => setRecipientSliders(currentRecipient.id, sliders)}
        recipientName={currentRecipient.name}
      />
    </div>
  );
}

function Step8Generate() {
  const router = useRouter();
  const { recipients, isGenerating, setIsGenerating, setRecommendations, occasion, isPrimeMember } = useOnboardingStore();
  const [progress, setProgress] = useState(0);

  const handleGenerate = async () => {
    setIsGenerating(true);
    setProgress(0);
    
    // Realistic progress estimation based on typical API call durations
    // Total estimated time: ~15-25 seconds (varies by API response times)
    const startTime = Date.now();
    const estimatedTotalTime = 20000; // 20 seconds average
    
    // Progress estimation - more realistic curve based on actual time
    const progressInterval = setInterval(() => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(Math.floor((elapsed / estimatedTotalTime) * 90), 90); // Cap at 90% until done
      setProgress(progress);
    }, 200); // Update every 200ms for smoother progress
    
    try {
      // Call the recommendations API
      const response = await fetch('/api/recommendations/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          recipients, 
          occasion: occasion || 'just_because',
          isPrimeMember: isPrimeMember ?? undefined,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to generate recommendations');
      }

      const data = await response.json();
      setRecommendations(data.recommendations);
      
      // Complete progress - actual completion
      setProgress(100);
      clearInterval(progressInterval);
      
      // Small delay to show 100% completion
      setTimeout(() => {
        router.push('/results');
      }, 500);
    } catch (error) {
      console.error('Error generating recommendations:', error);
      clearInterval(progressInterval);
      // For now, redirect anyway with mock data handling in results
      router.push('/results');
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] text-center">
      {isGenerating ? (
        <LoadingProgress 
          occasion={occasion || 'just_because'} 
          progress={progress} 
        />
      ) : (
        <>
          <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-[var(--coral-500)] to-[var(--coral-600)] flex items-center justify-center mb-8">
            <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
            </svg>
          </div>
          
          <h1 className="heading-display text-2xl text-white mb-4">
            Ready to find gifts!
          </h1>
          
          <p className="text-[var(--dark-300)] mb-8 max-w-md">
            We&apos;ll search top retailers and use AI to match products with{' '}
            {recipients.length === 1
              ? `${recipients[0].name || 'your recipient'}'s`
              : `your ${recipients.length} recipients'`}{' '}
            interests
          </p>

          {/* Summary */}
          <div className="w-full max-w-sm bg-[var(--dark-800)] rounded-xl p-4 mb-8 text-left border border-[var(--dark-700)]">
            <h3 className="font-semibold text-white mb-3">Summary</h3>
            {recipients.map((r) => (
              <div key={r.id} className="flex justify-between items-center py-2 border-b border-[var(--dark-700)] last:border-0">
                <span className="text-[var(--dark-200)]">{r.name || 'Unnamed'}</span>
                <span className="text-sm text-[var(--dark-400)]">
                  ${(r.budgetCents / 100).toFixed(0)} budget
                </span>
              </div>
            ))}
          </div>

          <Button size="xl" onClick={handleGenerate} isLoading={isGenerating}>
            Generate Recommendations
            <svg className="w-5 h-5 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
            </svg>
          </Button>
        </>
      )}
    </div>
  );
}

// Main page component
export default function OnboardingStepPage() {
  const params = useParams();
  const router = useRouter();
  const step = parseInt(params.step as string, 10);
  const store = useOnboardingStore();

  // Validate step number
  useEffect(() => {
    if (isNaN(step) || step < 1 || step > 8) {
      router.replace('/onboarding/1');
    }
  }, [step, router]);

  // Mark step as viewed
  useEffect(() => {
    store.setCurrentStep(step);
  }, [step]);

  const canProceed = selectCanProceedFromStep(store, step);

  const handleNext = () => {
    store.completeStep(step);
    if (step < 8) {
      router.push(`/onboarding/${step + 1}`);
    }
  };

  // Render step content
  const renderStep = () => {
    switch (step) {
      case 1:
        return <Step1Welcome />;
      case 2:
        return <Step2Intent />;
      case 3:
        return <Step3RecipientCount />;
      case 4:
        return <Step4RecipientDetails />;
      case 5:
        return <Step5Budget />;
      case 6:
        return <Step6Interests />;
      case 7:
        return <Step7Preferences />;
      case 8:
        return <Step8Generate />;
      default:
        return null;
    }
  };

  if (isNaN(step) || step < 1 || step > 8) {
    return null;
  }

  return (
    <div className="flex flex-col min-h-full">
      <div className="flex-1">
        {renderStep()}
      </div>
      
      {step !== 8 && (
        <WizardNavigation
          currentStep={step}
          canProceed={canProceed}
          onNext={handleNext}
          showSkip={step === 4 || step === 6 || step === 7}
        />
      )}
    </div>
  );
}
