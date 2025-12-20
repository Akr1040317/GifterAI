'use client';

import { Button } from '@/components/ui/Button';

interface SignupBannerProps {
  onSignup: () => void;
}

export function SignupBanner({ onSignup }: SignupBannerProps) {
  return (
    <div className="fixed bottom-0 left-0 right-0 z-30 bg-gradient-to-r from-[var(--coral-600)] to-[var(--purple-600)] shadow-2xl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="hidden sm:flex w-12 h-12 rounded-full bg-white/20 items-center justify-center flex-shrink-0">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" />
              </svg>
            </div>
            <div className="text-center sm:text-left">
              <p className="font-semibold text-white">
                Save your gift plan for free
              </p>
              <p className="text-sm text-white/80">
                Create an account to access your recommendations anytime
              </p>
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            <Button
              variant="secondary"
              size="sm"
              onClick={onSignup}
              className="whitespace-nowrap"
            >
              Sign up free
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default SignupBanner;
