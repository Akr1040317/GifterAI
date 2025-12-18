'use client';

import { useOnboardingStore } from '@/lib/store/onboardingStore';

interface WizardProgressProps {
  currentStep: number;
  totalSteps?: number;
}

const STEP_LABELS = [
  'Welcome',
  'About You',
  'Recipients',
  'Details',
  'Budget',
  'Interests',
  'Preferences',
  'Generate',
];

export function WizardProgress({ currentStep, totalSteps = 8 }: WizardProgressProps) {
  const { completedSteps } = useOnboardingStore();

  return (
    <div className="w-full">
      {/* Mobile: Simple progress bar */}
      <div className="md:hidden">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-medium text-[var(--navy-700)]">
            Step {currentStep} of {totalSteps}
          </span>
          <span className="text-sm text-[var(--navy-500)]">
            {STEP_LABELS[currentStep - 1]}
          </span>
        </div>
        <div className="h-2 bg-[var(--gray-200)] rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-[var(--coral-400)] to-[var(--coral-500)] transition-all duration-500 ease-out"
            style={{ width: `${(currentStep / totalSteps) * 100}%` }}
          />
        </div>
      </div>

      {/* Desktop: Step indicators */}
      <div className="hidden md:block">
        <div className="flex items-center justify-between">
          {Array.from({ length: totalSteps }, (_, i) => {
            const stepNum = i + 1;
            const isCompleted = completedSteps.includes(stepNum);
            const isCurrent = currentStep === stepNum;
            const isPast = stepNum < currentStep;

            return (
              <div key={stepNum} className="flex items-center">
                {/* Step circle */}
                <div className="flex flex-col items-center">
                  <div
                    className={`
                      w-10 h-10 rounded-full flex items-center justify-center
                      font-semibold text-sm transition-all duration-300
                      ${
                        isCurrent
                          ? 'bg-[var(--coral-500)] text-white shadow-lg shadow-[var(--coral-200)]'
                          : isCompleted || isPast
                          ? 'bg-[var(--coral-100)] text-[var(--coral-600)]'
                          : 'bg-[var(--gray-100)] text-[var(--gray-400)]'
                      }
                    `}
                  >
                    {isCompleted || isPast ? (
                      <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                        <path
                          fillRule="evenodd"
                          d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                          clipRule="evenodd"
                        />
                      </svg>
                    ) : (
                      stepNum
                    )}
                  </div>
                  <span
                    className={`
                      mt-2 text-xs font-medium transition-colors
                      ${isCurrent ? 'text-[var(--coral-600)]' : 'text-[var(--gray-500)]'}
                    `}
                  >
                    {STEP_LABELS[i]}
                  </span>
                </div>

                {/* Connector line */}
                {stepNum < totalSteps && (
                  <div
                    className={`
                      w-full h-0.5 mx-2
                      ${isPast ? 'bg-[var(--coral-300)]' : 'bg-[var(--gray-200)]'}
                      transition-colors duration-300
                    `}
                    style={{ minWidth: '40px' }}
                  />
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default WizardProgress;

