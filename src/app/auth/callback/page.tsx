'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/lib/firebase/auth';

export default function AuthCallbackPage() {
  const router = useRouter();
  const { completeMagicLinkSignIn, isAuthenticated } = useAuthStore();
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const handleMagicLinkSignIn = async () => {
      // Get stored email
      const email = typeof window !== 'undefined' 
        ? window.localStorage.getItem('emailForSignIn') 
        : null;

      if (!email) {
        setError('Please enter your email to complete sign-in');
        return;
      }

      try {
        await completeMagicLinkSignIn(email);
      } catch (err) {
        setError('Failed to complete sign-in. The link may have expired.');
      }
    };

    handleMagicLinkSignIn();
  }, [completeMagicLinkSignIn]);

  useEffect(() => {
    if (isAuthenticated) {
      // Check if there's a redirect URL stored
      const redirectUrl = typeof window !== 'undefined'
        ? window.localStorage.getItem('authRedirectUrl')
        : null;

      if (redirectUrl) {
        window.localStorage.removeItem('authRedirectUrl');
        router.push(redirectUrl);
      } else {
        router.push('/results');
      }
    }
  }, [isAuthenticated, router]);

  return (
    <div className="min-h-screen bg-background flex items-center justify-center">
      <div className="max-w-md w-full mx-auto px-6">
        <div className="text-center">
          {error ? (
            <>
              <div className="w-16 h-16 mx-auto mb-6 rounded-2xl bg-red-500/20 flex items-center justify-center">
                <svg className="w-8 h-8 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </div>
              <h1 className="text-2xl font-bold text-white mb-2 heading-display">
                Sign-in failed
              </h1>
              <p className="text-text-light mb-6">{error}</p>
              <button
                onClick={() => router.push('/')}
                className="text-coral-400 hover:text-coral-300 transition-colors"
              >
                Return to home
              </button>
            </>
          ) : (
            <>
              <div className="w-16 h-16 mx-auto mb-6 rounded-2xl bg-gradient-to-br from-coral-500 to-gold-400 flex items-center justify-center animate-pulse">
                <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v13m0-13V6a2 2 0 112 2h-2zm0 0V5.5A2.5 2.5 0 109.5 8H12zm-7 4h14M5 12a2 2 0 110-4h14a2 2 0 110 4M5 12v7a2 2 0 002 2h10a2 2 0 002-2v-7" />
                </svg>
              </div>
              <h1 className="text-2xl font-bold text-white mb-2 heading-display">
                Signing you in...
              </h1>
              <p className="text-text-light">
                Please wait while we complete your sign-in.
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}




