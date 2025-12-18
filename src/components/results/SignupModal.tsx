'use client';

import { useState } from 'react';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { useAuthStore } from '@/lib/firebase/auth';

interface SignupModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  trigger?: 'save_plan' | 'exit' | 'add_to_cart' | 'checkout';
}

const triggerMessages: Record<string, { title: string; subtitle: string }> = {
  save_plan: {
    title: 'Save your gift plan',
    subtitle: 'Create a free account to save your recipients and recommendations',
  },
  exit: {
    title: "Don't lose your progress!",
    subtitle: 'Sign up to save everything and come back anytime',
  },
  add_to_cart: {
    title: 'Save your cart',
    subtitle: 'Create an account to save your cart and share with others',
  },
  checkout: {
    title: 'Almost there!',
    subtitle: 'Sign up to proceed to checkout and track your orders',
  },
};

export function SignupModal({ isOpen, onClose, onSuccess, trigger = 'save_plan' }: SignupModalProps) {
  const [email, setEmail] = useState('');
  const [emailSent, setEmailSent] = useState(false);
  const { signInWithGoogle, signInWithEmailLink, isLoading, error } = useAuthStore();

  const message = triggerMessages[trigger];

  const handleGoogleSignIn = async () => {
    await signInWithGoogle();
    onSuccess();
  };

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    
    await signInWithEmailLink(email);
    setEmailSent(true);
    
    // For mock auth, immediately call success
    // In real Firebase, user would click email link
    setTimeout(() => {
      onSuccess();
    }, 1000);
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      size="sm"
    >
      <div className="text-center mb-6">
        <div className="w-16 h-16 rounded-full bg-gradient-to-br from-[var(--coral-500)] to-[var(--gold-400)] flex items-center justify-center mx-auto mb-4">
          <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v13m0-13V6a2 2 0 112 2h-2zm0 0V5.5A2.5 2.5 0 109.5 8H12zm-7 4h14M5 12a2 2 0 110-4h14a2 2 0 110 4M5 12v7a2 2 0 002 2h10a2 2 0 002-2v-7" />
          </svg>
        </div>
        <h2 className="text-xl font-bold text-[var(--navy-900)] heading-display mb-2">
          {message.title}
        </h2>
        <p className="text-[var(--navy-600)]">
          {message.subtitle}
        </p>
      </div>

      {emailSent ? (
        <div className="text-center py-6">
          <div className="w-12 h-12 rounded-full bg-[var(--success)] text-white flex items-center justify-center mx-auto mb-4">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <p className="font-medium text-[var(--navy-900)] mb-2">Check your email!</p>
          <p className="text-sm text-[var(--gray-500)]">
            We&apos;ve sent a sign-in link to <strong>{email}</strong>
          </p>
        </div>
      ) : (
        <>
          {/* Google Sign In */}
          <button
            onClick={handleGoogleSignIn}
            disabled={isLoading}
            className="
              w-full flex items-center justify-center gap-3
              px-4 py-3 mb-4
              bg-white border border-[var(--gray-300)]
              rounded-xl font-medium text-[var(--navy-700)]
              hover:bg-[var(--gray-50)]
              transition-colors
              disabled:opacity-50
            "
          >
            <svg className="w-5 h-5" viewBox="0 0 24 24">
              <path
                fill="#4285F4"
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              />
              <path
                fill="#34A853"
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              />
              <path
                fill="#FBBC05"
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
              />
              <path
                fill="#EA4335"
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
              />
            </svg>
            Continue with Google
          </button>

          {/* Divider */}
          <div className="flex items-center gap-4 mb-4">
            <div className="flex-1 h-px bg-[var(--gray-200)]" />
            <span className="text-sm text-[var(--gray-500)]">or</span>
            <div className="flex-1 h-px bg-[var(--gray-200)]" />
          </div>

          {/* Email Sign In */}
          <form onSubmit={handleEmailSubmit}>
            <Input
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mb-3"
            />
            <Button
              type="submit"
              fullWidth
              isLoading={isLoading}
              disabled={!email}
            >
              Continue with Email
            </Button>
          </form>

          {error && (
            <p className="mt-3 text-sm text-[var(--error)] text-center">{error}</p>
          )}

          {/* Terms */}
          <p className="mt-4 text-xs text-[var(--gray-500)] text-center">
            By continuing, you agree to our{' '}
            <a href="/privacy" className="text-[var(--coral-600)] hover:underline">
              Terms of Service
            </a>{' '}
            and{' '}
            <a href="/privacy" className="text-[var(--coral-600)] hover:underline">
              Privacy Policy
            </a>
          </p>
        </>
      )}

      {/* Skip option */}
      <button
        onClick={onClose}
        className="w-full mt-4 text-sm text-[var(--gray-500)] hover:text-[var(--gray-700)] transition-colors"
      >
        Skip for now
      </button>
    </Modal>
  );
}

export default SignupModal;

