'use client';

import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/Button';

interface WizardNavigationProps {
  currentStep: number;
  totalSteps?: number;
  canProceed?: boolean;
  showSkip?: boolean;
  onNext?: () => void;
  onBack?: () => void;
  onSkip?: () => void;
  nextLabel?: string;
  isLoading?: boolean;
}

export function WizardNavigation({
  currentStep,
  totalSteps = 8,
  canProceed = true,
  showSkip = false,
  onNext,
  onBack,
  onSkip,
  nextLabel,
  isLoading = false,
}: WizardNavigationProps) {
  const router = useRouter();

  const handleBack = () => {
    if (onBack) {
      onBack();
    } else if (currentStep > 1) {
      router.push(`/onboarding/${currentStep - 1}`);
    }
  };

  const handleNext = () => {
    if (onNext) {
      onNext();
    } else if (currentStep < totalSteps) {
      router.push(`/onboarding/${currentStep + 1}`);
    }
  };

  const handleSkip = () => {
    if (onSkip) {
      onSkip();
    } else if (currentStep < totalSteps) {
      router.push(`/onboarding/${currentStep + 1}`);
    }
  };

  const getNextLabel = () => {
    if (nextLabel) return nextLabel;
    if (currentStep === totalSteps) return 'Generate Recommendations';
    if (currentStep === 1) return 'Get Started';
    return 'Continue';
  };

  return (
    <div className="flex items-center justify-between gap-4 pt-6 border-t border-[var(--gray-200)]">
      <div>
        {currentStep > 1 && (
          <Button
            variant="ghost"
            onClick={handleBack}
            leftIcon={
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M15 19l-7-7 7-7"
                />
              </svg>
            }
          >
            Back
          </Button>
        )}
      </div>

      <div className="flex items-center gap-3">
        {showSkip && (
          <Button variant="ghost" onClick={handleSkip}>
            Skip
          </Button>
        )}
        <Button
          onClick={handleNext}
          disabled={!canProceed}
          isLoading={isLoading}
          rightIcon={
            currentStep < totalSteps ? (
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 5l7 7-7 7"
                />
              </svg>
            ) : (
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z"
                />
              </svg>
            )
          }
        >
          {getNextLabel()}
        </Button>
      </div>
    </div>
  );
}

export default WizardNavigation;

