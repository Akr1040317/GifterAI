'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuthStore } from '@/lib/firebase/auth';

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { user, isLoading, signOut } = useAuthStore();

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!isLoading && !user) {
      router.push('/results');
    }
  }, [user, isLoading, router]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[var(--gray-50)]">
        <div className="w-8 h-8 border-4 border-[var(--coral-500)] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!user) {
    return null;
  }

  return (
    <div className="min-h-screen bg-[var(--gray-50)]">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-white border-b border-[var(--gray-200)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <Link href="/app/dashboard" className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[var(--coral-500)] to-[var(--gold-400)] flex items-center justify-center">
                <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v13m0-13V6a2 2 0 112 2h-2zm0 0V5.5A2.5 2.5 0 109.5 8H12zm-7 4h14M5 12a2 2 0 110-4h14a2 2 0 110 4M5 12v7a2 2 0 002 2h10a2 2 0 002-2v-7" />
                </svg>
              </div>
              <span className="text-lg font-bold text-[var(--navy-900)] heading-display">
                GiftCart<span className="text-[var(--coral-500)]">AI</span>
              </span>
            </Link>

            <nav className="hidden md:flex items-center gap-6">
              <Link
                href="/app/dashboard"
                className="text-[var(--navy-600)] hover:text-[var(--coral-500)] transition-colors"
              >
                Dashboard
              </Link>
              <Link
                href="/app/cart"
                className="text-[var(--navy-600)] hover:text-[var(--coral-500)] transition-colors"
              >
                Cart
              </Link>
            </nav>

            <div className="flex items-center gap-4">
              {/* User menu */}
              <div className="flex items-center gap-3">
                <div className="text-right hidden sm:block">
                  <p className="text-sm font-medium text-[var(--navy-900)]">
                    {user.displayName || 'User'}
                  </p>
                  <p className="text-xs text-[var(--gray-500)]">{user.email}</p>
                </div>
                <div className="w-10 h-10 rounded-full bg-[var(--coral-100)] flex items-center justify-center">
                  {user.photoURL ? (
                    <img
                      src={user.photoURL}
                      alt={user.displayName || 'User'}
                      className="w-10 h-10 rounded-full"
                    />
                  ) : (
                    <span className="text-[var(--coral-600)] font-semibold">
                      {(user.displayName || user.email || 'U')[0].toUpperCase()}
                    </span>
                  )}
                </div>
              </div>

              <button
                onClick={() => signOut()}
                className="text-sm text-[var(--gray-500)] hover:text-[var(--gray-700)] transition-colors"
              >
                Sign out
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main content */}
      <main>{children}</main>
    </div>
  );
}




