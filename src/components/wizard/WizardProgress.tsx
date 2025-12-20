'use client';

const STEPS = [
  { number: 1, label: 'Start' },
  { number: 2, label: 'Occasion' },
  { number: 3, label: 'Count' },
  { number: 4, label: 'Details' },
  { number: 5, label: 'Budget' },
  { number: 6, label: 'Interests' },
  { number: 7, label: 'Preferences' },
  { number: 8, label: 'Generate' },
];

interface WizardProgressProps {
  currentStep: number;
}

export function WizardProgress({ currentStep }: WizardProgressProps) {
  return (
    <div className="w-full">
      {/* Progress bar */}
      <div className="relative h-1 bg-[var(--dark-700)] rounded-full overflow-hidden mb-3">
        <div
          className="absolute inset-y-0 left-0 bg-gradient-to-r from-[var(--coral-500)] to-[var(--coral-400)] rounded-full transition-all duration-500 ease-out"
          style={{ width: `${((currentStep - 1) / (STEPS.length - 1)) * 100}%` }}
        />
      </div>

      {/* Step indicators - simplified for mobile */}
      <div className="hidden sm:flex justify-between">
        {STEPS.map((step) => {
          const isCompleted = currentStep > step.number;
          const isCurrent = currentStep === step.number;
          const isPending = currentStep < step.number;

          return (
            <div
              key={step.number}
              className={`flex flex-col items-center transition-all duration-200 ${
                isCurrent ? 'scale-105' : ''
              }`}
            >
              <div
                className={`
                  w-8 h-8 rounded-full flex items-center justify-center
                  text-xs font-semibold transition-all duration-200 border-2
                  ${
                    isCompleted
                      ? 'bg-[var(--coral-500)] border-[var(--coral-500)] text-white'
                      : isCurrent
                      ? 'bg-[var(--dark-800)] border-[var(--coral-500)] text-[var(--coral-400)]'
                      : 'bg-[var(--dark-800)] border-[var(--dark-600)] text-[var(--dark-400)]'
                  }
                `}
              >
                {isCompleted ? (
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                ) : (
                  step.number
                )}
              </div>
              <span
                className={`
                  mt-1.5 text-xs font-medium
                  ${
                    isCompleted || isCurrent
                      ? 'text-[var(--dark-200)]'
                      : 'text-[var(--dark-500)]'
                  }
                `}
              >
                {step.label}
              </span>
            </div>
          );
        })}
      </div>

      {/* Mobile: just show current step */}
      <div className="sm:hidden flex items-center justify-center gap-2">
        <span className="text-xs text-[var(--dark-400)]">
          Step {currentStep} of {STEPS.length}
        </span>
        <span className="text-xs text-[var(--dark-300)] font-medium">
          {STEPS.find((s) => s.number === currentStep)?.label}
        </span>
      </div>
    </div>
  );
}

export default WizardProgress;
