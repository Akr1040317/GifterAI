'use client';

import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/Button';

interface WizardNavigationProps {
  currentStep: number;
  canProceed: boolean;
  onNext: () => void;
  showSkip?: boolean;
  skipLabel?: string;
  nextLabel?: string;
}

export function WizardNavigation({
  currentStep,
  canProceed,
  onNext,
  showSkip = false,
  skipLabel = 'Skip for now',
  nextLabel = 'Continue',
}: WizardNavigationProps) {
  const router = useRouter();

  const handleBack = () => {
    if (currentStep > 1) {
      router.push(`/onboarding/${currentStep - 1}`);
    }
  };

  const handleSkip = () => {
    if (currentStep < 8) {
      router.push(`/onboarding/${currentStep + 1}`);
    }
  };

  return (
    <div className="sticky bottom-0 bg-gradient-to-t from-[var(--dark-950)] via-[var(--dark-950)] to-transparent pt-8 pb-6 -mx-4 px-4 sm:-mx-6 sm:px-6">
      <div className="flex items-center justify-between gap-4">
        {/* Back button */}
        <Button
          variant="ghost"
          onClick={handleBack}
          disabled={currentStep === 1}
          leftIcon={
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          }
          className={currentStep === 1 ? 'invisible' : ''}
        >
          Back
        </Button>

        {/* Right side: Skip + Next */}
        <div className="flex items-center gap-3">
          {showSkip && (
            <button
              onClick={handleSkip}
              className="text-sm text-[var(--dark-400)] hover:text-[var(--dark-200)] transition-colors"
            >
              {skipLabel}
            </button>
          )}

          <Button
            onClick={onNext}
            disabled={!canProceed}
            rightIcon={
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            }
          >
            {nextLabel}
          </Button>
        </div>
      </div>
    </div>
  );
}

export default WizardNavigation;
