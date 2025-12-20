'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/Button';
import { useAuthStore } from '@/lib/firebase/auth';
import { SignupModal } from '@/components/results/SignupModal';

interface OnboardingSignupPromptProps {
  onSignupSuccess?: () => void;
}

export function OnboardingSignupPrompt({ onSignupSuccess }: OnboardingSignupPromptProps) {
  const { user } = useAuthStore();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [hasShown, setHasShown] = useState(false);

  // Only show once per session
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const shown = sessionStorage.getItem('onboarding_signup_shown');
      if (shown) {
        setHasShown(true);
      }
    }
  }, []);

  // Don't show if user is already logged in or already shown
  if (user || hasShown) {
    return null;
  }

  const handleSignup = () => {
    setIsModalOpen(true);
    if (typeof window !== 'undefined') {
      sessionStorage.setItem('onboarding_signup_shown', 'true');
    }
  };

  const handleSuccess = () => {
    setIsModalOpen(false);
    setHasShown(true);
    onSignupSuccess?.();
  };

  const handleClose = () => {
    setIsModalOpen(false);
    setHasShown(true);
    if (typeof window !== 'undefined') {
      sessionStorage.setItem('onboarding_signup_shown', 'true');
    }
  };

  return (
    <>
      <div className="bg-gradient-to-r from-[var(--coral-500)]/20 to-[var(--purple-500)]/20 border border-[var(--coral-500)]/30 rounded-xl p-4 mb-6">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-[var(--coral-500)]/20 flex items-center justify-center flex-shrink-0">
              <svg className="w-5 h-5 text-[var(--coral-400)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" />
              </svg>
            </div>
            <div>
              <p className="font-semibold text-white text-sm">
                Save your progress
              </p>
              <p className="text-xs text-[var(--dark-300)]">
                Sign up free to continue later from any device
              </p>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            <Button
              variant="secondary"
              size="sm"
              onClick={handleSignup}
              className="whitespace-nowrap"
            >
              Sign up free
            </Button>
            <button
              onClick={handleClose}
              className="text-xs text-[var(--dark-400)] hover:text-[var(--dark-300)] px-2"
            >
              Maybe later
            </button>
          </div>
        </div>
      </div>

      <SignupModal
        isOpen={isModalOpen}
        onClose={handleClose}
        onSuccess={handleSuccess}
        trigger="save_plan"
      />
    </>
  );
}

export default OnboardingSignupPrompt;
