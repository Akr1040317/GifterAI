'use client';

interface SignupBannerProps {
  onSignup: () => void;
}

export function SignupBanner({ onSignup }: SignupBannerProps) {
  return (
    <div className="fixed bottom-0 left-0 right-0 z-30 bg-gradient-to-r from-[var(--coral-500)] to-[var(--coral-600)] shadow-2xl">
      <div className="max-w-7xl mx-auto px-4 py-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-4 text-white">
            <div className="hidden sm:flex w-12 h-12 rounded-full bg-white/20 items-center justify-center">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" />
              </svg>
            </div>
            <div>
              <p className="font-semibold">Save your gift list!</p>
              <p className="text-sm text-white/80">
                Create a free account to save recipients, cart, and access from anywhere
              </p>
            </div>
          </div>
          <div className="flex gap-3 w-full sm:w-auto">
            <button
              onClick={onSignup}
              className="
                flex-1 sm:flex-none px-6 py-2.5
                bg-white text-[var(--coral-600)]
                rounded-xl font-semibold
                hover:bg-[var(--gray-100)]
                transition-colors
              "
            >
              Sign up free
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default SignupBanner;

