'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useOnboardingStore } from '@/lib/store/onboardingStore';
import { useAuthStore } from '@/lib/firebase/auth';
import { Button } from '@/components/ui/Button';

export default function DashboardPage() {
  const { user } = useAuthStore();
  const { recipients, recommendations, cart, occasion } = useOnboardingStore();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return null;
  }

  const formatPrice = (cents: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(cents / 100);
  };

  const hasRecommendations = recommendations && Object.keys(recommendations).length > 0;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Welcome Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-[var(--navy-900)] heading-display mb-2">
          Welcome back{user?.displayName ? `, ${user.displayName.split(' ')[0]}` : ''}!
        </h1>
        <p className="text-[var(--navy-600)]">
          Manage your gift plans and saved recipients
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        <div className="bg-white rounded-2xl p-6 border border-[var(--gray-200)]">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-[var(--coral-100)] flex items-center justify-center">
              <svg className="w-6 h-6 text-[var(--coral-600)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
            </div>
            <div>
              <p className="text-2xl font-bold text-[var(--navy-900)]">{recipients.length}</p>
              <p className="text-sm text-[var(--gray-500)]">Recipients</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-6 border border-[var(--gray-200)]">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-[var(--gold-100)] flex items-center justify-center">
              <svg className="w-6 h-6 text-[var(--gold-600)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
              </svg>
            </div>
            <div>
              <p className="text-2xl font-bold text-[var(--navy-900)]">
                {hasRecommendations
                  ? Object.values(recommendations).reduce((sum, r) => sum + r.items.length, 0)
                  : 0}
              </p>
              <p className="text-sm text-[var(--gray-500)]">Recommendations</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-6 border border-[var(--gray-200)]">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-[var(--navy-100)] flex items-center justify-center">
              <svg className="w-6 h-6 text-[var(--navy-600)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
            </div>
            <div>
              <p className="text-2xl font-bold text-[var(--navy-900)]">{cart.itemCount}</p>
              <p className="text-sm text-[var(--gray-500)]">Cart Items</p>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        {/* Current Plan */}
        <div className="bg-white rounded-2xl p-6 border border-[var(--gray-200)]">
          <h2 className="text-lg font-bold text-[var(--navy-900)] mb-4">Current Gift Plan</h2>
          
          {recipients.length > 0 ? (
            <>
              <div className="space-y-3 mb-4">
                {recipients.map((recipient) => (
                  <div
                    key={recipient.id}
                    className="flex items-center justify-between p-3 bg-[var(--gray-50)] rounded-xl"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-[var(--coral-100)] flex items-center justify-center">
                        <span className="text-[var(--coral-600)] font-semibold">
                          {(recipient.name || 'R')[0].toUpperCase()}
                        </span>
                      </div>
                      <div>
                        <p className="font-medium text-[var(--navy-900)]">
                          {recipient.name || 'Unnamed'}
                        </p>
                        <p className="text-sm text-[var(--gray-500)]">
                          {formatPrice(recipient.budgetCents)} budget
                        </p>
                      </div>
                    </div>
                    <Link href={`/app/recipient/${recipient.id}`}>
                      <Button variant="ghost" size="sm">
                        View
                      </Button>
                    </Link>
                  </div>
                ))}
              </div>
              <Link href="/results">
                <Button fullWidth>View Recommendations</Button>
              </Link>
            </>
          ) : (
            <div className="text-center py-8">
              <p className="text-[var(--gray-500)] mb-4">No gift plan yet</p>
              <Link href="/onboarding/1">
                <Button>Start New Plan</Button>
              </Link>
            </div>
          )}
        </div>

        {/* Cart Preview */}
        <div className="bg-white rounded-2xl p-6 border border-[var(--gray-200)]">
          <h2 className="text-lg font-bold text-[var(--navy-900)] mb-4">Your Cart</h2>
          
          {cart.items.length > 0 ? (
            <>
              <div className="space-y-3 mb-4">
                {cart.items.slice(0, 3).map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center gap-3 p-3 bg-[var(--gray-50)] rounded-xl"
                  >
                    <img
                      src={item.product.imageUrl}
                      alt={item.product.title}
                      className="w-12 h-12 object-contain bg-white rounded-lg"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-[var(--navy-900)] text-sm line-clamp-1">
                        {item.product.title}
                      </p>
                      <p className="text-sm text-[var(--coral-600)]">
                        {formatPrice(item.product.price.amountCents)}
                      </p>
                    </div>
                  </div>
                ))}
                {cart.items.length > 3 && (
                  <p className="text-sm text-[var(--gray-500)] text-center">
                    +{cart.items.length - 3} more items
                  </p>
                )}
              </div>
              <div className="flex items-center justify-between mb-4 pt-4 border-t border-[var(--gray-200)]">
                <span className="text-[var(--navy-600)]">Total</span>
                <span className="text-xl font-bold text-[var(--navy-900)]">
                  {formatPrice(cart.totalCents)}
                </span>
              </div>
              <Link href="/app/cart">
                <Button fullWidth>View Cart</Button>
              </Link>
            </>
          ) : (
            <div className="text-center py-8">
              <p className="text-[var(--gray-500)] mb-4">Your cart is empty</p>
              <Link href="/results">
                <Button variant="outline">Browse Recommendations</Button>
              </Link>
            </div>
          )}
        </div>
      </div>

      {/* Recent Activity / Tips */}
      <div className="bg-gradient-to-br from-[var(--coral-50)] to-[var(--gold-50)] rounded-2xl p-6 border border-[var(--coral-100)]">
        <h2 className="text-lg font-bold text-[var(--navy-900)] mb-4">Quick Tips</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-lg bg-[var(--coral-500)] text-white flex items-center justify-center flex-shrink-0">
              1
            </div>
            <div>
              <p className="font-medium text-[var(--navy-900)]">Use thumbs feedback</p>
              <p className="text-sm text-[var(--navy-600)]">
                Rate recommendations to improve future suggestions
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-lg bg-[var(--coral-500)] text-white flex items-center justify-center flex-shrink-0">
              2
            </div>
            <div>
              <p className="font-medium text-[var(--navy-900)]">Check delivery dates</p>
              <p className="text-sm text-[var(--navy-600)]">
                Make sure gifts arrive before your deadline
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-lg bg-[var(--coral-500)] text-white flex items-center justify-center flex-shrink-0">
              3
            </div>
            <div>
              <p className="font-medium text-[var(--navy-900)]">Compare prices</p>
              <p className="text-sm text-[var(--navy-600)]">
                Click "View on retailer" to check current deals
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}




