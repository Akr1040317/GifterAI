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
  trigger: 'save_plan' | 'exit' | 'add_to_cart' | 'checkout' | 'view_results' | 'save_cart';
  allowSkip?: boolean;
  onSkip?: () => void;
}

const triggerMessages = {
  save_plan: {
    title: 'Save your gift plan',
    subtitle: 'Create a free account to save your recommendations and access them anytime.',
  },
  exit: {
    title: 'Save before you go?',
    subtitle: 'Sign up to keep your gift plan safe. You can always come back to it later.',
  },
  add_to_cart: {
    title: 'Keep your cart saved',
    subtitle: 'Create an account to save your cart across devices and sessions.',
  },
  checkout: {
    title: 'Sign up to checkout',
    subtitle: 'Create a free account to proceed with your purchase.',
  },
  view_results: {
    title: 'See your personalized recommendations',
    subtitle: 'Sign up free to view your custom gift recommendations and save them for later.',
  },
  save_cart: {
    title: 'Save your cart for later',
    subtitle: 'Create a free account to keep your cart items across devices and sessions.',
  },
};

export function SignupModal({ isOpen, onClose, onSuccess, trigger, allowSkip = false, onSkip }: SignupModalProps) {
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [magicLinkSent, setMagicLinkSent] = useState(false);
  const [error, setError] = useState('');
  
  const { signInWithGoogle, sendMagicLink } = useAuthStore();

  const { title, subtitle } = triggerMessages[trigger];

  const handleGoogleSignup = async () => {
    setIsLoading(true);
    setError('');
    try {
      await signInWithGoogle();
      onSuccess();
    } catch (err) {
      setError('Failed to sign in with Google. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleMagicLink = async () => {
    if (!email) {
      setError('Please enter your email');
      return;
    }

    setIsLoading(true);
    setError('');
    try {
      await sendMagicLink(email);
      setMagicLinkSent(true);
    } catch (err) {
      setError('Failed to send magic link. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleClose = () => {
    setEmail('');
    setError('');
    setMagicLinkSent(false);
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={handleClose} size="sm">
      <div className="text-center">
        {/* Icon */}
        <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-[var(--coral-500)] to-[var(--coral-600)] flex items-center justify-center">
          <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v13m0-13V6a2 2 0 112 2h-2zm0 0V5.5A2.5 2.5 0 109.5 8H12zm-7 4h14M5 12a2 2 0 110-4h14a2 2 0 110 4M5 12v7a2 2 0 002 2h10a2 2 0 002-2v-7" />
          </svg>
        </div>

        <h2 className="text-xl font-bold text-white heading-display mb-2">
          {title}
        </h2>
        <p className="text-[var(--dark-300)] mb-6">{subtitle}</p>

        {magicLinkSent ? (
          <div className="bg-[var(--success)]/10 border border-[var(--success)]/30 rounded-xl p-4">
            <svg className="w-12 h-12 mx-auto text-[var(--success)] mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
            </svg>
            <p className="font-semibold text-white mb-1">Check your email!</p>
            <p className="text-sm text-[var(--dark-300)]">
              We sent a magic link to <strong className="text-white">{email}</strong>. Click it to sign in.
            </p>
          </div>
        ) : (
          <>
            {/* Google Sign In */}
            <Button
              variant="secondary"
              fullWidth
              onClick={handleGoogleSignup}
              isLoading={isLoading}
              className="mb-4 bg-white text-[var(--dark-900)] hover:bg-[var(--dark-100)]"
              leftIcon={
                <svg className="w-5 h-5" viewBox="0 0 24 24">
                  <path
                    fill="currentColor"
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  />
                  <path
                    fill="currentColor"
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  />
                  <path
                    fill="currentColor"
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                  />
                  <path
                    fill="currentColor"
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                  />
                </svg>
              }
            >
              Continue with Google
            </Button>

            <div className="flex items-center gap-4 my-4">
              <div className="flex-1 h-px bg-[var(--dark-700)]" />
              <span className="text-sm text-[var(--dark-500)]">or</span>
              <div className="flex-1 h-px bg-[var(--dark-700)]" />
            </div>

            {/* Email Magic Link */}
            <div className="space-y-3">
              <Input
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleMagicLink()}
              />
              <Button
                variant="outline"
                fullWidth
                onClick={handleMagicLink}
                isLoading={isLoading}
              >
                Send magic link
              </Button>
            </div>

            {error && (
              <p className="text-red-400 text-sm mt-4">{error}</p>
            )}

            <p className="text-xs text-[var(--dark-500)] mt-4">
              By signing up, you agree to our Terms of Service and Privacy Policy
            </p>

            {allowSkip && onSkip && (
              <Button
                variant="ghost"
                fullWidth
                onClick={onSkip}
                className="mt-3 text-[var(--dark-400)] hover:text-white"
              >
                Skip for now
              </Button>
            )}
          </>
        )}
      </div>
    </Modal>
  );
}

export default SignupModal;
